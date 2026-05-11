import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: [
        "booking_accepted",
        "booking_arrived",
        "booking_updated",
        "chat_message",
        "payment_update",
        "technician_approved",
        "technician_rejected",
        "technician_suspended"
      ],
      required: true
    },
    title: { type: String, required: true },
    body: { type: String, required: true },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    entityType: { type: String },
    metadata: { type: Object, default: {} },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date }
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, createdAt: -1 });

export const Notification =
  mongoose.models.Notification || mongoose.model("Notification", notificationSchema);
