import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  timeout: 30000,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("interntrack_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthAttempt =
      url.includes("/api/users/login") || url.includes("/api/users/register");

    if (status === 401 && !isAuthAttempt && typeof window !== "undefined") {
      localStorage.removeItem("interntrack_token");
      window.dispatchEvent(new Event("interntrack:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export default api;
