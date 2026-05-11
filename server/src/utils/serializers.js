export function serializeTechnician(technician) {
  const numericRating = Number(technician.rating ?? 0);
  const ratingCount = Number(technician.ratingCount ?? 0);
  const completedJobs = Number(technician.completedJobs ?? 0);
  const distanceKm = Number(technician.distanceKm ?? 0);
  const experience = Number(technician.experience ?? 0);

  return {
    id: technician._id.toString(),
    technicianId: technician._id.toString(),
    name: technician.name,
    specialty: technician.specialty,
    category: technician.category,
    rating: `${numericRating.toFixed(1)} / 5.0`,
    ratingValue: numericRating,
    ratingCount,
    experience: `${experience} years`,
    distance: `${distanceKm.toFixed(1)} km away`,
    distanceKm,
    priceRange: technician.priceRange,
    initials: technician.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2),
    matchScore: `${Math.max(0, Math.round(numericRating * 20))}%`,
    summary: technician.description,
    description: technician.description,
    availability: technician.isAvailable ? "Available" : "Currently unavailable",
    isAvailable: Boolean(technician.isAvailable),
    liveStatus: technician.liveStatus ?? "offline",
    responseTime: technician.responseTime ?? "Not enough data yet",
    completedJobs: `${completedJobs} completed jobs`,
    basePrice: `${technician.priceRange.split("-")[0].trim()} service call`,
    accent: "from-brand-pink via-brand-purple to-brand-blue"
  };
}

export function serializeBooking(booking) {
  const technician = booking.technicianId;
  const customer = booking.customerId;

  return {
    id: booking._id.toString(),
    technicianId:
      technician && typeof technician === "object" && technician._id
        ? technician._id.toString()
        : booking.technicianId.toString(),
    customerId:
      customer && typeof customer === "object" && customer._id
        ? customer._id.toString()
        : booking.customerId.toString(),
    customerName: booking.customerName,
    technicianName: technician?.name ?? booking.technicianName,
    technicianSpecialty: technician?.specialty ?? booking.technicianSpecialty,
    address: booking.address,
    problem: booking.problem,
    category: booking.category,
    estimatedRange: booking.estimatedRange,
    finalPrice: booking.finalPrice,
    status: booking.status,
    scheduledFor: booking.scheduledFor,
    createdAt: booking.createdAt,
    timeline: (booking.timeline ?? []).map((entry) => ({
      status: entry.status,
      label: entry.label,
      description: entry.description,
      timestamp: entry.timestamp
    }))
  };
}

export function serializeChat(chat) {
  return {
    id: chat._id.toString(),
    bookingId:
      chat.bookingId && typeof chat.bookingId === "object" && chat.bookingId._id
        ? chat.bookingId._id.toString()
        : chat.bookingId.toString(),
    messages: chat.messages.map((message) => ({
      id: message._id.toString(),
      sender: message.senderRole,
      senderRole: message.senderRole,
      senderId: message.senderId.toString(),
      text: message.text,
      timestamp: message.timestamp
    }))
  };
}
