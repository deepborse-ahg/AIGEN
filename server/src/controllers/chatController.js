import { Booking } from "../models/Booking.js";
import { Chat } from "../models/Chat.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { serializeChat } from "../utils/serializers.js";
import { emitToUser, getSocketServer } from "../utils/socket.js";

export const getChatByBooking = asyncHandler(async (request, response) => {
  const booking = await Booking.findById(request.params.bookingId).populate("technicianId");
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  const isAllowed =
    request.user.role === "admin" ||
    booking.customerId?.toString() === request.user.id ||
    booking.technicianId?.userId?.toString() === request.user.id;

  if (!isAllowed) {
    throw new AppError("Access denied", 403);
  }

  const chat = await Chat.findOne({ bookingId: booking._id }).populate("bookingId");
  if (!chat) {
    throw new AppError("Chat not found", 404);
  }

  sendSuccess(response, serializeChat(chat));
});

export const postChatMessage = asyncHandler(async (request, response) => {
  const booking = await Booking.findById(request.params.bookingId).populate("technicianId");
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  const isAllowed =
    request.user.role === "admin" ||
    booking.customerId?.toString() === request.user.id ||
    booking.technicianId?.userId?.toString() === request.user.id;

  if (!isAllowed) {
    throw new AppError("Access denied", 403);
  }

  const chat = await Chat.findOne({ bookingId: booking._id });
  if (!chat) {
    throw new AppError("Chat not found", 404);
  }

  chat.messages.push({
    senderRole: request.user.role,
    senderId: request.user.id,
    text: request.body.text
  });
  await chat.save();
  await chat.populate("bookingId");

  const payload = serializeChat(chat);
  const lastMessage = payload.messages[payload.messages.length - 1];
  const io = getSocketServer();
  io?.to(booking._id.toString()).emit("chat:message", lastMessage);
  if (booking.customerId) {
    emitToUser(booking.customerId.toString(), "chat:message", {
      ...lastMessage,
      bookingId: booking._id.toString()
    });
  }
  if (booking.technicianId?.userId) {
    emitToUser(booking.technicianId.userId.toString(), "chat:message", {
      ...lastMessage,
      bookingId: booking._id.toString()
    });
  }

  sendSuccess(response, lastMessage, "Message sent", 201);
});
