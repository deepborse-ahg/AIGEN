import axios from "axios";

const STORAGE_KEY = "gen-serv-auth";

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
  timeout: 30000 // Increased timeout for Render cold starts & Gemini AI
});

apiClient.interceptors.request.use((config) => {
  const auth = getStoredSession();
  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }

  return config;
});

// Implement basic retry logic for 502/503/504 (Render cold starts)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    
    // Auth redirect
    if (error.response?.status === 401) {
      localStorage.removeItem(STORAGE_KEY);
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }

    // Retry logic for 5xx errors or network timeouts
    if (!config || !config.retry) {
      config.retry = 0;
    }

    const maxRetries = 2;
    if (config.retry < maxRetries) {
      const status = error.response?.status;
      // Retry on Network Error (undefined status) or 502 Bad Gateway / 503 Service Unavailable / 504 Gateway Timeout
      if (!status || status === 502 || status === 503 || status === 504) {
        config.retry += 1;
        
        // Exponential backoff
        const delay = Math.pow(2, config.retry) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
        
        return apiClient(config);
      }
    }

    return Promise.reject(error);
  }
);
