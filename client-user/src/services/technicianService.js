import { apiClient } from "./api/client";

export async function getTechnicianById(id) {
  const response = await apiClient.get(`/technicians/${id}`);
  return response.data.data;
}

export async function getPublicTechnicians(params = {}) {
  const response = await apiClient.get("/technicians", { params });
  return response.data.data;
}

export async function getTechnicianReviews(id) {
  const response = await apiClient.get(`/reviews/technician/${id}`);
  return response.data.data;
}
