import { io } from "socket.io-client";

import { apiClient } from "../api/client";
import { getStoredAuth } from "../authService";

let socket;

export async function getDashboardSummary() {
  const response = await apiClient.get("/technician/dashboard");
  return response.data.data;
}

export async function getRequests() {
  const response = await apiClient.get("/technician/requests");
  return response.data.data;
}

export async function updateRequestDecision(requestId, decision, finalPrice) {
  const response = await apiClient.patch(`/technician/requests/${requestId}`, {
    decision,
    finalPrice
  });
  return response.data.data;
}

export async function getActiveJobs() {
  const response = await apiClient.get("/technician/jobs");
  return response.data.data;
}

export async function updateJobStatus(jobId, status) {
  const response = await apiClient.patch(`/technician/jobs/${jobId}`, { status });
  return response.data.data;
}

export async function getProfile() {
  const response = await apiClient.get("/technician/profile");
  return response.data.data;
}

export async function getTechnicianMessages() {
  const response = await apiClient.get("/technician/messages");
  return response.data.data;
}

export async function getChatMessages(bookingId) {
  const response = await apiClient.get(`/chats/${bookingId}`);
  return response.data.data.messages ?? [];
}

export async function sendChatMessage(bookingId, text) {
  const response = await apiClient.post(`/chats/${bookingId}`, { text });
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

export function connectTechnicianRealtime(handlers = {}) {
  const auth = getStoredAuth();
  const liveSocket = io(import.meta.env.VITE_SOCKET_URL ?? "http://localhost:5000", {
    auth: { token: auth?.token },
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000
  });

  if (handlers.onBookingRequest) liveSocket.on("booking:request", handlers.onBookingRequest);
  if (handlers.onBookingUpdated) liveSocket.on("booking:updated", handlers.onBookingUpdated);
  if (handlers.onChatMessage) liveSocket.on("chat:message", handlers.onChatMessage);
  if (handlers.onCounters) liveSocket.on("technician:counters", handlers.onCounters);
  if (handlers.onVerification) liveSocket.on("technician:verification", handlers.onVerification);
  if (handlers.onRatingUpdated) {
    liveSocket.on("technician:rating-updated", handlers.onRatingUpdated);
  }

  return () => {
    if (handlers.onBookingRequest) liveSocket.off("booking:request", handlers.onBookingRequest);
    if (handlers.onBookingUpdated) liveSocket.off("booking:updated", handlers.onBookingUpdated);
    if (handlers.onChatMessage) liveSocket.off("chat:message", handlers.onChatMessage);
    if (handlers.onCounters) liveSocket.off("technician:counters", handlers.onCounters);
    if (handlers.onVerification) liveSocket.off("technician:verification", handlers.onVerification);
    if (handlers.onRatingUpdated) {
      liveSocket.off("technician:rating-updated", handlers.onRatingUpdated);
    }
    liveSocket.disconnect();
  };
}
