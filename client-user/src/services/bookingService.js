import { apiClient } from "./api/client";

export async function createBooking(payload) {
  const response = await apiClient.post("/bookings", payload);
  return response.data.data;
}

export async function getBookingById(id) {
  const response = await apiClient.get(`/bookings/${id}`);
  return response.data.data;
}

export async function getBookings() {
  const response = await apiClient.get("/bookings");
  return response.data.data.items ?? [];
}
