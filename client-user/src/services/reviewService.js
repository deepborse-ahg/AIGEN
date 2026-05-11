import { apiClient } from "./api/client";

export async function submitReview(bookingId, payload) {
  const response = await apiClient.post(`/reviews/booking/${bookingId}`, payload);
  return response.data.data;
}
