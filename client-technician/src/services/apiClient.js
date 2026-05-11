import axios from "axios";

import { clearStoredAuth, STORAGE_KEY } from "./authService";

function getStoredSession() {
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

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
  timeout: 10000
});

apiClient.interceptors.request.use((config) => {
  const auth = getStoredSession();
  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearStoredAuth();
      window.location.href = import.meta.env.VITE_USER_LOGIN_URL ?? "http://localhost:5173/login";
    }

    return Promise.reject(error);
  }
);
