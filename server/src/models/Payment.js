import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    technicianId: { type: mongoose.Schema.Types.ObjectId, ref: "Technician", required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["pending", "authorized", "captured", "failed", "refunded"],
      default: "pending"
    },
    provider: { type: String },
    providerPaymentId: { type: String },
    transactionReference: { type: String },
    metadata: { type: Object, default: {} }
  },
  { timestamps: true }
);

paymentSchema.index({ bookingId: 1 });
paymentSchema.index({ customerId: 1, createdAt: -1 });
paymentSchema.index({ technicianId: 1, createdAt: -1 });
paymentSchema.index({ status: 1, createdAt: -1 });

export const Payment = mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
