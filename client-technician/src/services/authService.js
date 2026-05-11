import axios from "axios";

export const STORAGE_KEY = "gen-serv-auth";
const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";

export async function initializeAuthFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const authCode = params.get("authCode");

  if (!authCode) {
    return;
  }

  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/handoff/exchange`,
      {
        code: authCode,
        targetApp: "technician"
      },
      {
        timeout: 10000
      }
    );

    const session = {
      token: response.data.data.token,
      user: response.data.data.user
    };

    if (session.user.role !== "technician") {
      throw new Error("Role mismatch");
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch (error) {
    const existing = getStoredAuth();
    if (existing?.token && existing?.user?.role === "technician") {
      return;
    }
    throw new Error(error.response?.data?.message ?? "Unable to exchange technician login token.");
  } finally {
    params.delete("authCode");
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${params.toString() ? `?${params}` : ""}`
    );
  }
}

export function getStoredAuth() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function clearStoredAuth() {
  localStorage.removeItem(STORAGE_KEY);
}
