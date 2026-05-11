import { apiClient } from "./api/client";

export const STORAGE_KEY = "gen-serv-auth";

function serializeSession(data) {
  return {
    token: data.token,
    user: data.user
  };
}

export function storeAuthSession(session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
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

export function initializeAuthFromUrl() {
  return Promise.resolve();
}

export async function loginUser(credentials) {
  const response = await apiClient.post("/auth/login", credentials);
  const session = serializeSession(response.data.data);
  storeAuthSession(session);
  return session;
}

export async function registerUserAccount(payload) {
  const response = await apiClient.post("/auth/register", payload);
  const session = serializeSession(response.data.data);
  storeAuthSession(session);
  return session;
}

export async function loginWithGoogle(idToken) {
  const response = await apiClient.post("/auth/google", { idToken });
  const session = serializeSession(response.data.data);
  storeAuthSession(session);
  return session;
}

export async function registerTechnicianAccount(payload) {
  const response = await apiClient.post("/auth/register-technician", payload);
  const session = serializeSession(response.data.data);
  storeAuthSession(session);
  return {
    ...session,
    onboardingStatus: response.data.data.onboardingStatus
  };
}

export async function fetchCurrentUser() {
  const response = await apiClient.get("/auth/me");
  return response.data.data;
}

export function hasRequiredRole(role) {
  const auth = getStoredAuth();
  return auth?.user?.role === role;
}

export function buildCrossAppRedirectUrl(baseUrl, authCode) {
  const url = new URL(baseUrl);
  url.searchParams.set("authCode", authCode);
  return url.toString();
}

export function getRedirectPathByRole(role) {
  if (role === "technician") return "/technician/dashboard";
  if (role === "admin") return "/admin/dashboard";
  return "/";
}

export async function redirectByRole(session) {
  const path = getRedirectPathByRole(session.user.role);
  return path;
}
