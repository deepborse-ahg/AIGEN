import { Booking } from "../models/Booking.js";
import { Technician } from "../models/Technician.js";
import { emitToUser, getSocketServer } from "./socket.js";

function toNumber(value) {
  return Number(value ?? 0);
}

export async function buildAdminRealtimeSnapshot() {
  const [pendingTechnicians, activeTechnicians, totalBookings, completedBookings, disputedBookings] =
    await Promise.all([
      Technician.countDocuments({ "verification.status": "pending" }),
      Technician.countDocuments({ liveStatus: { $in: ["online", "busy"] } }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "completed" }),
      Booking.countDocuments({ status: "disputed" })
    ]);

  return {
    pendingTechnicians: toNumber(pendingTechnicians),
    activeTechnicians: toNumber(activeTechnicians),
    totalBookings: toNumber(totalBookings),
    completedBookings: toNumber(completedBookings),
    disputedBookings: toNumber(disputedBookings)
  };
}

export async function emitAdminSnapshot() {
  const io = getSocketServer();
  if (!io) return;
  const snapshot = await buildAdminRealtimeSnapshot();
  io.to("role:admin").emit("admin:analytics", snapshot);
}

export async function emitTechnicianCounters(technicianId, technicianUserId) {
  const [pendingRequests, activeJobs, completedJobs] = await Promise.all([
    Booking.countDocuments({ technicianId, status: "pending" }),
    Booking.countDocuments({
      technicianId,
      status: { $in: ["negotiating", "accepted", "on_the_way", "arrived", "in_progress"] }
    }),
    Booking.countDocuments({ technicianId, status: "completed" })
  ]);

  emitToUser(technicianUserId, "technician:counters", {
    pendingRequests: toNumber(pendingRequests),
    activeJobs: toNumber(activeJobs),
    completedJobs: toNumber(completedJobs)
  });
}
