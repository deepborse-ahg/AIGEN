import { AvailabilitySlot } from "../models/AvailabilitySlot.js";
import { Booking } from "../models/Booking.js";
import { Chat } from "../models/Chat.js";
import { Message } from "../models/Message.js";
import { Technician } from "../models/Technician.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { buildTimelineEntry, canTransitionBookingStatus } from "../utils/bookingLifecycle.js";
import { createNotification } from "../utils/notificationService.js";
import { serializeBooking } from "../utils/serializers.js";
import { getSocketServer } from "../utils/socket.js";
import { emitAdminSnapshot, emitTechnicianCounters } from "../utils/realtimeEvents.js";

async function getCurrentTechnician(userId) {
  const technician = await Technician.findOne({ userId });
  if (!technician) {
    throw new AppError("Technician profile not found", 404);
  }

  return technician;
}

function formatCurrency(amount, currency = "INR") {
  if (amount === undefined || amount === null || Number.isNaN(Number(amount))) {
    return "₹0";
  }

  const normalizedCurrency = String(currency || "INR").toUpperCase();
  const symbol = normalizedCurrency === "INR" ? "₹" : "$";
  return `${symbol}${Number(amount).toFixed(2)}`;
}

export const getTechnicianDashboard = asyncHandler(async (request, response) => {
  const technician = await getCurrentTechnician(request.user.id);
  const technicianBookings = await Booking.find({ technicianId: technician._id });
  const completedJobs = technicianBookings.filter((booking) => booking.status === "completed");
  const pendingPayout = completedJobs.reduce((sum, booking) => {
    const parsed = Number(booking.finalPriceAmount);
    return sum + (Number.isNaN(parsed) ? 0 : parsed);
  }, 0);

  sendSuccess(response, {
    summary: {
      technicianName: technician.name,
      role: "Technician",
      earningsThisMonth: formatCurrency(pendingPayout, technician.currency),
      requestsToday: technicianBookings.filter((booking) => booking.status === "pending").length,
      activeJobs: technicianBookings.filter((booking) =>
        ["negotiating", "accepted", "on_the_way", "arrived", "in_progress"].includes(booking.status)
      ).length,
      completionRate: technicianBookings.length
        ? `${Math.round((completedJobs.length / technicianBookings.length) * 100)}%`
        : "0%"
    },
    earningsBreakdown: [
      { label: "Completed jobs", value: `${completedJobs.length}` },
      {
        label: "Average ticket",
        value: completedJobs.length
          ? formatCurrency(Math.round(pendingPayout / completedJobs.length), technician.currency)
          : formatCurrency(0, technician.currency)
      },
      { label: "Pending payouts", value: formatCurrency(pendingPayout, technician.currency) }
    ]
  });
});

export const getTechnicianRequests = asyncHandler(async (request, response) => {
  const technician = await getCurrentTechnician(request.user.id);
  const bookings = await Booking.find({
    technicianId: technician._id,
    status: { $in: ["pending"] }
  }).sort({ createdAt: -1 });

  sendSuccess(
    response,
    bookings.map((booking) => ({
      id: booking._id.toString(),
      bookingId: booking._id.toString(),
      customerName: booking.customerName,
      address: booking.address,
      problem: booking.problem,
      budget: booking.estimatedRange ?? formatCurrency(booking.estimatedMinPrice, booking.currency),
      preferredTime: booking.scheduledFor ?? booking.scheduledForAt?.toISOString() ?? "To be scheduled"
    }))
  );
});

export const decideOnRequest = asyncHandler(async (request, response) => {
  const technician = await getCurrentTechnician(request.user.id);
  const booking = await Booking.findOne({
    _id: request.params.id,
    technicianId: technician._id
  })
    .populate("technicianId")
    .populate("customerId", "-password");

  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  const { decision, finalPrice, finalPriceAmount } = request.body;
  if (decision === "accept") {
    booking.status = "negotiating";
    booking.finalPrice = finalPrice ?? booking.finalPrice;
    if (finalPriceAmount !== undefined && finalPriceAmount !== null) {
      booking.finalPriceAmount = Number(finalPriceAmount);
      booking.finalPrice = formatCurrency(booking.finalPriceAmount, booking.currency);
    }
    booking.timeline.push(
      buildTimelineEntry("negotiating", "Technician accepted the request and started price negotiation.")
    );
  } else if (decision === "reject") {
    booking.status = "rejected";
    booking.timeline.push(buildTimelineEntry("rejected", "Technician declined the request."));
  }

  await booking.save();

  const io = getSocketServer();
  io?.to(booking._id.toString()).emit("booking:updated", serializeBooking(booking));
  await emitTechnicianCounters(technician._id, technician.userId);
  await emitAdminSnapshot();
  await createNotification({
    userId: booking.customerId._id,
    type: "booking_updated",
    title: "Booking update",
    body: `Technician ${decision === "accept" ? "accepted" : "rejected"} your request.`,
    entityId: booking._id,
    entityType: "booking",
    metadata: {
      bookingId: booking._id.toString(),
      status: booking.status
    }
  });

  sendSuccess(response, serializeBooking(booking), `Request ${decision}ed`);
});

export const getTechnicianJobs = asyncHandler(async (request, response) => {
  const technician = await getCurrentTechnician(request.user.id);
  const bookings = await Booking.find({
    technicianId: technician._id,
    status: {
      $in: ["negotiating", "accepted", "on_the_way", "arrived", "in_progress", "completed", "disputed"]
    }
  }).sort({ updatedAt: -1 });

  sendSuccess(
    response,
    bookings.map((booking) => ({
      id: booking._id.toString(),
      bookingId: booking._id.toString(),
      customerName: booking.customerName,
      address: booking.address,
      problem: booking.problem,
      price:
        booking.finalPriceAmount !== undefined && booking.finalPriceAmount !== null
          ? `${formatCurrency(booking.finalPriceAmount, booking.currency)} final quote`
          : booking.finalPrice
            ? `${booking.finalPrice} final quote`
            : "Pending final quote",
      status: booking.status
    }))
  );
});

export const updateTechnicianJob = asyncHandler(async (request, response) => {
  const technician = await getCurrentTechnician(request.user.id);
  const booking = await Booking.findOne({
    _id: request.params.id,
    technicianId: technician._id
  })
    .populate("technicianId")
    .populate("customerId", "-password");

  if (!booking) {
    throw new AppError("Job not found", 404);
  }

  const { status, finalPrice, finalPriceAmount, description } = request.body;
  const nextStatus = status ?? booking.status;

  if (!canTransitionBookingStatus(booking.status, nextStatus)) {
    throw new AppError(
      `Invalid booking status transition from ${booking.status} to ${nextStatus}`,
      400,
      { code: "INVALID_BOOKING_STATUS_TRANSITION" }
    );
  }

  booking.status = nextStatus;
  booking.finalPrice = finalPrice ?? booking.finalPrice;
  if (finalPriceAmount !== undefined && finalPriceAmount !== null) {
    booking.finalPriceAmount = Number(finalPriceAmount);
    booking.finalPrice = formatCurrency(booking.finalPriceAmount, booking.currency);
  }
  booking.timeline.push(buildTimelineEntry(booking.status, description));
  await booking.save();

  const payload = serializeBooking(booking);
  const io = getSocketServer();
  io?.to(booking._id.toString()).emit("booking:updated", payload);
  await emitTechnicianCounters(technician._id, technician.userId);
  await emitAdminSnapshot();
  await createNotification({
    userId: booking.customerId._id,
    type: booking.status === "arrived" ? "booking_arrived" : "booking_updated",
    title: "Booking progress update",
    body: `Your technician marked booking as ${booking.status.replaceAll("_", " ")}.`,
    entityId: booking._id,
    entityType: "booking",
    metadata: {
      bookingId: booking._id.toString(),
      status: booking.status
    }
  });

  sendSuccess(
    response,
    {
      id: booking._id.toString(),
      bookingId: booking._id.toString(),
      customerName: booking.customerName,
      address: booking.address,
      problem: booking.problem,
      price:
        booking.finalPriceAmount !== undefined && booking.finalPriceAmount !== null
          ? `${formatCurrency(booking.finalPriceAmount, booking.currency)} final quote`
          : booking.finalPrice
            ? `${booking.finalPrice} final quote`
            : "Pending final quote",
      status: booking.status
    },
    "Job updated"
  );
});

export const updateTechnicianProfile = asyncHandler(async (request, response) => {
  const technician = await getCurrentTechnician(request.user.id);
  const updates = request.body;

  if (updates.name !== undefined) technician.name = updates.name;
  if (updates.phone !== undefined) technician.phone = updates.phone;
  if (updates.profilePhotoUrl !== undefined) technician.profilePhotoUrl = updates.profilePhotoUrl;
  if (updates.skills !== undefined) technician.skills = updates.skills;
  if (updates.serviceCategories !== undefined) {
    technician.serviceCategories = updates.serviceCategories;
    technician.category = updates.serviceCategories[0] ?? technician.category;
  }
  if (updates.specialty !== undefined) technician.specialty = updates.specialty;
  if (updates.description !== undefined) technician.description = updates.description;
  if (updates.experience !== undefined) technician.experience = updates.experience;
  if (updates.isAvailable !== undefined) technician.isAvailable = updates.isAvailable;
  if (updates.liveStatus !== undefined) technician.liveStatus = updates.liveStatus;
  if (updates.serviceRadiusKm !== undefined) technician.serviceRadiusKm = updates.serviceRadiusKm;
  if (updates.basePriceAmount !== undefined) {
    technician.basePriceAmount = updates.basePriceAmount;
    technician.priceRange = `${formatCurrency(updates.basePriceAmount, technician.currency)} - ${formatCurrency(
      updates.basePriceAmount * 1.8,
      technician.currency
    )}`;
  }

  const location = technician.location ?? {};
  if (updates.city !== undefined) location.city = updates.city;
  if (updates.addressLine !== undefined) location.addressLine = updates.addressLine;
  if (updates.pincode !== undefined) location.pincode = updates.pincode;
  if (updates.lat !== undefined) location.lat = updates.lat;
  if (updates.lng !== undefined) location.lng = updates.lng;
  technician.location = location;

  await technician.save();

  sendSuccess(response, {
    id: technician._id.toString(),
    name: technician.name,
    phone: technician.phone,
    profilePhotoUrl: technician.profilePhotoUrl,
    skills: technician.skills,
    serviceCategories: technician.serviceCategories,
    experience: technician.experience,
    isAvailable: technician.isAvailable,
    liveStatus: technician.liveStatus,
    location: technician.location,
    verificationStatus: technician.verification?.status ?? "pending"
  });
});

export const upsertAvailabilitySlots = asyncHandler(async (request, response) => {
  const technician = await getCurrentTechnician(request.user.id);
  const { startsAt, endsAt } = request.body;

  if (new Date(endsAt) <= new Date(startsAt)) {
    throw new AppError("endsAt must be after startsAt", 400);
  }

  const slot = await AvailabilitySlot.create({
    technicianId: technician._id,
    startsAt: new Date(startsAt),
    endsAt: new Date(endsAt),
    isBooked: false
  });

  sendSuccess(response, {
    id: slot._id.toString(),
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    isBooked: slot.isBooked
  });
});

export const getAvailabilitySlots = asyncHandler(async (request, response) => {
  const technician = await getCurrentTechnician(request.user.id);
  const slots = await AvailabilitySlot.find({ technicianId: technician._id }).sort({ startsAt: 1 });

  sendSuccess(
    response,
    slots.map((slot) => ({
      id: slot._id.toString(),
      startsAt: slot.startsAt,
      endsAt: slot.endsAt,
      isBooked: slot.isBooked,
      bookingId: slot.bookingId?.toString() ?? null
    }))
  );
});

export const getTechnicianProfile = asyncHandler(async (request, response) => {
  const technician = await getCurrentTechnician(request.user.id);

  sendSuccess(response, {
    fullName: technician.name,
    email: request.user.email,
    phone: technician.phone ?? env.DEFAULT_TECHNICIAN_PHONE ?? "Configured in profile",
    serviceArea: technician.location?.city ?? "Configured from technician profile",
    specialties:
      technician.skills?.length > 0
        ? technician.skills
        : String(technician.specialty ?? "")
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
    bio: technician.description
  });
});

export const getTechnicianMessages = asyncHandler(async (request, response) => {
  const technician = await getCurrentTechnician(request.user.id);
  const booking = await Booking.findOne({ technicianId: technician._id }).sort({ updatedAt: -1 });

  if (!booking) {
    return sendSuccess(response, []);
  }

  const chat = await Chat.findOne({ bookingId: booking._id });
  if (!chat) {
    return sendSuccess(response, []);
  }

  const messages = await Message.find({ chatId: chat._id }).sort({ createdAt: 1 }).limit(100);
  sendSuccess(
    response,
    messages.map((message) => ({
      id: message._id.toString(),
      sender: message.senderRole,
      text: message.text,
      timestamp: message.createdAt
    }))
  );
});
