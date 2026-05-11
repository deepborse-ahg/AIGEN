import mongoose from "mongoose";

const timelineEntrySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    label: { type: String, required: true },
    description: { type: String, required: true },
    timestamp: { type: Date }
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Technician",
      required: true
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    customerName: { type: String, required: true },
    address: { type: String, required: true },
    problem: { type: String, required: true },
    category: { type: String, required: true },
    estimatedRange: { type: String, required: true },
    finalPrice: { type: String },
    estimatedMinPrice: { type: Number },
    estimatedMaxPrice: { type: Number },
    finalPriceAmount: { type: Number },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: [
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
      ],
      default: "pending"
    },
    scheduledFor: { type: String },
    scheduledForAt: { type: Date },
    cancelledBy: { type: String, enum: ["user", "technician", "admin"], default: null },
    cancellationReason: { type: String },
    disputedBy: { type: String, enum: ["user", "technician", "admin"], default: null },
    disputeReason: { type: String },
    timeline: [timelineEntrySchema]
  },
  { timestamps: true }
);

bookingSchema.index({ customerId: 1, createdAt: -1 });
bookingSchema.index({ technicianId: 1, createdAt: -1 });
bookingSchema.index({ status: 1, updatedAt: -1 });

export const Booking = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
