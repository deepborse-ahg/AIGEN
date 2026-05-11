export const bookingStatuses = [
  "pending",
  "rejected",
  "negotiating",
  "accepted",
  "on_the_way",
  "arrived",
  "in_progress",
  "completed",
  "cancelled",
  "disputed"
];

export const statusLabels = {
  pending: "Booking request submitted",
  rejected: "Request declined",
  negotiating: "Technician reviewing details",
  accepted: "Booking accepted",
  on_the_way: "Technician on the way",
  arrived: "Technician arrived",
  in_progress: "Work in progress",
  completed: "Service completed",
  cancelled: "Booking cancelled",
  disputed: "Booking disputed"
};

export const statusDescriptions = {
  pending: "Your request was created and is waiting for technician review.",
  rejected: "The assigned technician declined this request.",
  negotiating: "The technician is reviewing details and preparing final pricing.",
  accepted: "The booking has been confirmed and scheduled.",
  on_the_way: "The technician is traveling to the service location.",
  arrived: "The technician has reached your location.",
  in_progress: "Service work is actively underway.",
  completed: "The job was completed successfully.",
  cancelled: "This booking was cancelled before completion.",
  disputed: "This booking has been marked as disputed and requires resolution."
};

export const bookingTransitionMap = {
  pending: ["negotiating", "rejected", "cancelled"],
  negotiating: ["accepted", "cancelled", "disputed"],
  accepted: ["on_the_way", "cancelled", "disputed"],
  on_the_way: ["arrived", "cancelled", "disputed"],
  arrived: ["in_progress", "cancelled", "disputed"],
  in_progress: ["completed", "disputed"],
  completed: [],
  rejected: [],
  cancelled: [],
  disputed: []
};

export function canTransitionBookingStatus(currentStatus, nextStatus) {
  if (!currentStatus || !nextStatus) {
    return false;
  }

  if (currentStatus === nextStatus) {
    return true;
  }

  const allowed = bookingTransitionMap[currentStatus] ?? [];
  return allowed.includes(nextStatus);
}

export function buildTimelineEntry(status, description = statusDescriptions[status]) {
  return {
    status,
    label: statusLabels[status],
    description,
    timestamp: new Date()
  };
}
