import { Booking } from "../models/Booking.js";
import { Technician } from "../models/Technician.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { emitAdminSnapshot } from "../utils/realtimeEvents.js";
import { emitToUser } from "../utils/socket.js";

export const getAdminOverview = asyncHandler(async (request, response) => {
  const [userCount, technicianCount, bookingCount, pendingTechnicians] = await Promise.all([
    User.countDocuments({ role: "user" }),
    Technician.countDocuments(),
    Booking.countDocuments(),
    Technician.countDocuments({ "verification.status": "pending" })
  ]);

  sendSuccess(response, {
    stats: [
      { label: "Total users", value: `${userCount}`, hint: "Across all active regions" },
      { label: "Total technicians", value: `${technicianCount}`, hint: "Verified plus pending review" },
      { label: "Total bookings", value: `${bookingCount}`, hint: "Current records in the system" },
      { label: "Pending verifications", value: `${pendingTechnicians}`, hint: "Technicians awaiting admin review" }
    ]
  });
});

export const getAdminUsers = asyncHandler(async (request, response) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  sendSuccess(
    response,
    users.map((user) => ({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.isActive ? "active" : "inactive"
    }))
  );
});

export const getAdminTechnicians = asyncHandler(async (request, response) => {
  const technicians = await Technician.find().sort({ createdAt: -1 });
  sendSuccess(
    response,
    technicians.map((technician) => ({
      id: technician._id.toString(),
      name: technician.name,
      specialty: technician.specialty,
      categories: technician.serviceCategories?.join(", ") ?? technician.category,
      status: technician.verification?.status ?? technician.status,
      rating: Number(technician.rating).toFixed(1),
      completedJobs: technician.completedJobs ?? 0,
      city: technician.location?.city ?? "-",
      isAvailable: technician.isAvailable,
      idProofUrl: technician.verification?.idProofUrl ?? null,
      aadhaarLast4: technician.verification?.aadhaarLast4 ?? null
    }))
  );
});

export const updateAdminTechnician = asyncHandler(async (request, response) => {
  const technician = await Technician.findById(request.params.id);
  if (!technician) {
    throw new AppError("Technician not found", 404);
  }

  const nextStatus = request.body.status ?? technician.verification?.status ?? technician.status;
  technician.verification = technician.verification ?? {};
  technician.verification.status = nextStatus;
  technician.verification.notes = request.body.note ?? technician.verification.notes;
  technician.verification.reviewedBy = request.user.id;
  technician.verification.reviewedAt = new Date();

  if (nextStatus === "approved") {
    technician.status = "approved";
  } else if (nextStatus === "rejected") {
    technician.status = "rejected";
  } else if (nextStatus === "suspended") {
    technician.status = "rejected";
  } else {
    technician.status = "pending";
  }

  await technician.save();

  if (nextStatus === "suspended") {
    await User.findByIdAndUpdate(technician.userId, { isActive: false });
  } else if (nextStatus === "approved") {
    await User.findByIdAndUpdate(technician.userId, { isActive: true });
  }
  emitToUser(technician.userId.toString(), "technician:verification", {
    technicianId: technician._id.toString(),
    status: nextStatus
  });
  await emitAdminSnapshot();

  sendSuccess(response, {
    id: technician._id.toString(),
    name: technician.name,
    specialty: technician.specialty,
    categories: technician.serviceCategories?.join(", ") ?? technician.category,
    status: technician.verification?.status ?? technician.status,
    rating: Number(technician.rating).toFixed(1),
    completedJobs: technician.completedJobs ?? 0,
    city: technician.location?.city ?? "-",
    isAvailable: technician.isAvailable,
    idProofUrl: technician.verification?.idProofUrl ?? null,
    aadhaarLast4: technician.verification?.aadhaarLast4 ?? null
  });
});

export const getAdminBookings = asyncHandler(async (request, response) => {
  const bookings = await Booking.find()
    .populate("technicianId")
    .populate("customerId", "-password")
    .sort({ createdAt: -1 });

  sendSuccess(
    response,
    bookings.map((booking) => ({
      id: booking._id.toString(),
      user: booking.customerName,
      technician: booking.technicianId?.name ?? "Unassigned",
      status: booking.status,
      amount: booking.finalPrice ?? booking.estimatedRange
    }))
  );
});
