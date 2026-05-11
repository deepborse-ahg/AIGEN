import mongoose from "mongoose";

const availabilitySlotSchema = new mongoose.Schema(
  {
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Technician",
      required: true
    },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    isBooked: { type: Boolean, default: false },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: null }
  },
  { timestamps: true }
);

availabilitySlotSchema.index({ technicianId: 1, startsAt: 1, endsAt: 1 });
availabilitySlotSchema.index({ technicianId: 1, isBooked: 1, startsAt: 1 });

export const AvailabilitySlot =
  mongoose.models.AvailabilitySlot ||
  mongoose.model("AvailabilitySlot", availabilitySlotSchema);
