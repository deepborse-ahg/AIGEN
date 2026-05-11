import { apiClient } from "../api/client";

export async function getAdminOverview() {
  const response = await apiClient.get("/admin/overview");
  return response.data.data;
}

export async function getUsers() {
  const response = await apiClient.get("/admin/users");
  return response.data.data;
}

export async function getTechnicians() {
  const response = await apiClient.get("/admin/technicians");
  return response.data.data;
}

export async function updateTechnicianStatus(id, status) {
  const response = await apiClient.patch(`/admin/technicians/${id}`, { status });
  return response.data.data;
}

export async function getBookings() {
  const response = await apiClient.get("/admin/bookings");
  return response.data.data;
}
