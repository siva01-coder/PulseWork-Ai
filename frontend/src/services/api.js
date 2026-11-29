
import axios from "axios";

// Approved API domains
const ALLOWED_DOMAINS = [
  "http://localhost:5000",
  "https://your-production-api.com",
];

// Get API URL from environment variable
const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// Check whether configured API domain is approved
const configuredOrigin = new URL(API_URL).origin;

if (!ALLOWED_DOMAINS.includes(configuredOrigin)) {
  throw new Error("Unauthorized API domain configuration!");
}

// Create Axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: validate every outgoing URL
api.interceptors.request.use(
  (config) => {
    const requestUrl = new URL(
      config.url || "",
      config.baseURL || API_URL
    );

    if (!ALLOWED_DOMAINS.includes(requestUrl.origin)) {
      return Promise.reject(
        new Error("Blocked API request: Domain not whitelisted!")
      );
    }

    if (requestUrl.origin !== configuredOrigin) {
      return Promise.reject(
        new Error("Request must use the configured API domain!")
      );
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error(
        "API Error:",
        error.response.status,
        error.response.data
      );
    } else if (error.request) {
      console.error("Server not responding:", error.message);
    } else {
      console.error("Request Error:", error.message);
    }

    return Promise.reject(error);
  }
);

export default api;
