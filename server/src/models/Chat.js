import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      unique: true
    },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    lastMessageAt: { type: Date }
  },
  { timestamps: true }
);

chatSchema.index({ participants: 1, lastMessageAt: -1 });

export const Chat = mongoose.models.Chat || mongoose.model("Chat", chatSchema);
