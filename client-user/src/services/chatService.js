import { io } from "socket.io-client";

import { apiClient } from "./api/client";
import { getStoredAuth } from "./authService";

let socket;

export async function getChatMessages(bookingId) {
  const response = await apiClient.get(`/chats/${bookingId}`);
  return response.data.data.messages ?? [];
}

export async function sendChatMessage(bookingId, payload) {
  const response = await apiClient.post(`/chats/${bookingId}`, payload);
  return response.data.data;
}

export function connectBookingSocket(bookingId, onMessage, onBookingUpdated) {
  const auth = getStoredAuth();
  socket = io(import.meta.env.VITE_SOCKET_URL ?? "http://localhost:5000", {
    auth: {
      token: auth?.token
    },
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000
  });

  socket.on("connect", () => {
    socket.emit("join-booking-room", bookingId);
  });
  socket.on("chat:message", onMessage);
  socket.on("booking:updated", onBookingUpdated);
  socket.on("booking:request", onBookingUpdated);

  return () => {
    if (socket.connected) {
      socket.emit("leave-booking-room", bookingId);
    }
    socket.off("chat:message", onMessage);
    socket.off("booking:updated", onBookingUpdated);
    socket.off("booking:request", onBookingUpdated);
    socket.disconnect();
  };
}
