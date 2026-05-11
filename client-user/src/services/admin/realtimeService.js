import { io } from "socket.io-client";
import { getStoredAuth } from "../authService";

export function connectAdminRealtime(handlers = {}) {
  const auth = getStoredAuth();
  const socket = io(import.meta.env.VITE_SOCKET_URL ?? "http://localhost:5000", {
    auth: { token: auth?.token },
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000
  });

  if (handlers.onAnalytics) socket.on("admin:analytics", handlers.onAnalytics);
  if (handlers.onBookingUpdated) socket.on("booking:updated", handlers.onBookingUpdated);
  if (handlers.onBookingRequest) socket.on("booking:request", handlers.onBookingRequest);
  if (handlers.onTechnicianVerification) {
    socket.on("technician:verification", handlers.onTechnicianVerification);
  }

  return () => {
    if (handlers.onAnalytics) socket.off("admin:analytics", handlers.onAnalytics);
    if (handlers.onBookingUpdated) socket.off("booking:updated", handlers.onBookingUpdated);
    if (handlers.onBookingRequest) socket.off("booking:request", handlers.onBookingRequest);
    if (handlers.onTechnicianVerification) {
      socket.off("technician:verification", handlers.onTechnicianVerification);
    }
    socket.disconnect();
  };
}
