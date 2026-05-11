import mongoose from "mongoose";

import { Booking } from "../models/Booking.js";
import { Chat } from "../models/Chat.js";
import { Technician } from "../models/Technician.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { buildTimelineEntry, canTransitionBookingStatus } from "../utils/bookingLifecycle.js";
import { createNotification } from "../utils/notificationService.js";
import { serializeBooking } from "../utils/serializers.js";
import { emitToUser, getSocketServer } from "../utils/socket.js";
import { emitAdminSnapshot, emitTechnicianCounters } from "../utils/realtimeEvents.js";

async function populateBookingQuery(query) {
  return query.populate("technicianId").populate("customerId", "-password");
}

function parsePriceRange(rangeValue) {
  const numbers = String(rangeValue ?? "")
    .match(/\d+(\.\d+)?/g)
    ?.map(Number);

  if (!numbers || numbers.length === 0) {
    return { min: null, max: null };
  }

  if (numbers.length === 1) {
    return { min: numbers[0], max: numbers[0] };
  }

  return { min: numbers[0], max: numbers[1] };
}

function toCurrencyString(amount, currency = "INR") {
  if (amount === undefined || amount === null || Number.isNaN(Number(amount))) {
    return undefined;
  }

  const normalizedCurrency = String(currency || "INR").toUpperCase();
  const symbol = normalizedCurrency === "INR" ? "₹" : "$";
  return `${symbol}${Number(amount).toFixed(2)}`;
}

function assertBookingAccess(booking, user) {
  const isOwner =
    user.role === "admin" ||
    booking.customerId?._id?.toString() === user.id ||
    booking.customerId?.toString?.() === user.id ||
    booking.technicianId?.userId?.toString?.() === user.id;

  if (!isOwner) {
    throw new AppError("Access denied", 403);
  }
}

function assertStatusChangePermission(actorRole, nextStatus) {
  if (actorRole === "admin") {
    return;
  }

  const userAllowed = ["accepted", "cancelled", "disputed"];
  const technicianAllowed = [
    "negotiating",
    "rejected",
    "accepted",
    "on_the_way",
    "arrived",
    "in_progress",
    "completed",
    "disputed"
  ];

  if (actorRole === "user" && !userAllowed.includes(nextStatus)) {
    throw new AppError("Users are not allowed to set this booking status", 403);
  }

  if (actorRole === "technician" && !technicianAllowed.includes(nextStatus)) {
    throw new AppError("Technicians are not allowed to set this booking status", 403);
  }
}

async function emitBookingUpdateAndNotifications({ booking, actorRole }) {
  const payload = serializeBooking(booking);
  const io = getSocketServer();
  io?.to(booking._id.toString()).emit("booking:updated", payload);

  const notificationTargets = [];
  if (booking.customerId?._id) {
    notificationTargets.push({
      userId: booking.customerId._id,
      role: "user"
    });
  }

  if (booking.technicianId?.userId) {
    notificationTargets.push({
      userId: booking.technicianId.userId,
      role: "technician"
    });
  }

  const typeByStatus = {
    accepted: "booking_accepted",
    arrived: "booking_arrived"
  };
  const notificationType = typeByStatus[booking.status] ?? "booking_updated";

  await Promise.all(
    notificationTargets
      .filter((entry) => entry.role !== actorRole)
      .map((entry) =>
        createNotification({
          userId: entry.userId,
          type: notificationType,
          title: "Booking update",
          body: `Booking ${booking._id.toString().slice(-6)} moved to ${booking.status.replaceAll("_", " ")}`,
          entityId: booking._id,
          entityType: "booking",
          metadata: {
            bookingId: booking._id.toString(),
            status: booking.status
          }
        })
      )
  );
}

export const createBooking = asyncHandler(async (request, response) => {
  const { technicianId, customerName, address, problem, category = "General Service" } = request.body;

  if (!mongoose.Types.ObjectId.isValid(technicianId)) {
    throw new AppError("Invalid technicianId", 400);
  }

  const technician = await Technician.findOne({ _id: technicianId, status: "approved" });

  if (!technician) {
    throw new AppError("Technician not found", 404);
  }

  const parsedRange = parsePriceRange(technician.priceRange);
  const booking = await Booking.create({
    technicianId: technician._id,
    customerId: request.user.id,
    customerName,
    address,
    problem,
    category,
    estimatedRange: technician.priceRange,
    estimatedMinPrice: parsedRange.min,
    estimatedMaxPrice: parsedRange.max,
    currency: technician.currency ?? "INR",
    scheduledFor: "Awaiting technician confirmation",
    scheduledForAt: null,
    status: "pending",
    timeline: [buildTimelineEntry("pending")]
  });

  await Chat.create({
    bookingId: booking._id,
    participants: [booking.customerId, technician.userId],
    lastMessageAt: null
  });

  const hydrated = await populateBookingQuery(Booking.findById(booking._id));
  const payload = serializeBooking(hydrated);

  emitToUser(technician.userId, "booking:request", payload);
  emitToUser(technician.userId, "booking:updated", payload);
  await emitTechnicianCounters(technician._id, technician.userId);
  await emitAdminSnapshot();

  sendSuccess(response, payload, "Booking created", 201);
});

export const getBookings = asyncHandler(async (request, response) => {
  const page = Number(request.query.page ?? 1);
  const limit = Math.min(50, Number(request.query.limit ?? 20));
  const skip = (page - 1) * limit;
  const search = String(request.query.search ?? "").trim();
  const status = String(request.query.status ?? "").trim();

  const filter = {};
  if (request.user.role === "user") {
    filter.customerId = request.user.id;
  } else if (request.user.role === "technician") {
    const technician = await Technician.findOne({ userId: request.user.id }).select("_id");
    filter.technicianId = technician?._id ?? null;
  }
  if (status) {
    filter.status = status;
  }
  if (search) {
    filter.$or = [
      { customerName: { $regex: search, $options: "i" } },
      { problem: { $regex: search, $options: "i" } },
      { address: { $regex: search, $options: "i" } }
    ];
  }

  const [bookings, total] = await Promise.all([
    populateBookingQuery(Booking.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)),
    Booking.countDocuments(filter)
  ]);
  sendSuccess(response, {
    items: bookings.map(serializeBooking),
    page,
    limit,
    total
  });
});

export const getBookingById = asyncHandler(async (request, response) => {
  const booking = await populateBookingQuery(Booking.findById(request.params.id));
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  assertBookingAccess(booking, request.user);

  sendSuccess(response, serializeBooking(booking));
});

export const updateBookingStatus = asyncHandler(async (request, response) => {
  const booking = await populateBookingQuery(Booking.findById(request.params.id));
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  assertBookingAccess(booking, request.user);

  const { status, finalPrice, finalPriceAmount, description, cancellationReason, disputeReason } =
    request.body;
  const nextStatus = status ?? booking.status;
  assertStatusChangePermission(request.user.role, nextStatus);

  if (request.user.role !== "admin" && !canTransitionBookingStatus(booking.status, nextStatus)) {
    throw new AppError(
      `Invalid booking status transition from ${booking.status} to ${nextStatus}`,
      400,
      { code: "INVALID_BOOKING_STATUS_TRANSITION" }
    );
  }

  booking.status = nextStatus;

  if (finalPrice !== undefined) {
    booking.finalPrice = finalPrice;
  }

  if (finalPriceAmount !== undefined && finalPriceAmount !== null) {
    booking.finalPriceAmount = Number(finalPriceAmount);
    booking.finalPrice = toCurrencyString(booking.finalPriceAmount, booking.currency) ?? booking.finalPrice;
  }

  if (nextStatus === "cancelled") {
    booking.cancelledBy = request.user.role;
    booking.cancellationReason = cancellationReason ?? description ?? "Cancelled by user";
  }

  if (nextStatus === "disputed") {
    booking.disputedBy = request.user.role;
    booking.disputeReason = disputeReason ?? description ?? "Marked as disputed";
  }

  booking.timeline.push(
    buildTimelineEntry(
      booking.status,
      description ??
        (nextStatus === "cancelled"
          ? booking.cancellationReason
          : nextStatus === "disputed"
            ? booking.disputeReason
            : undefined)
    )
  );
  await booking.save();

  await booking.populate("technicianId");
  await booking.populate("customerId", "-password");

  await emitBookingUpdateAndNotifications({ booking, actorRole: request.user.role });
  if (booking.technicianId?._id && booking.technicianId?.userId) {
    await emitTechnicianCounters(booking.technicianId._id, booking.technicianId.userId);
  }
  await emitAdminSnapshot();

  sendSuccess(response, serializeBooking(booking), "Booking updated");
});
