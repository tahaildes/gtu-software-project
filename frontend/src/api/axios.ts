// src/api/axios.ts
import axios from "axios";

const getBaseURL = (): string => {
  const isLocalhost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  if (isLocalhost) {
    // Dev ortamı: Vite proxy /api -> http://localhost:8080
    return "/api";
  }

  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (!envUrl) {
    console.warn(
      "VITE_API_BASE_URL is not set. Falling back to /api. Check your env config."
    );
    return "/api";
  }

  return envUrl;
};

const instance = axios.create({
  baseURL: getBaseURL(),
  headers: {
    "Content-Type": "application/json",
  },
});

instance.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("auth_token") ?? sessionStorage.getItem("auth_token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: handle 401/403 centrally
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401 || status === 403) {
      // notify app to logout or show message
      try {
        window.dispatchEvent(
          new CustomEvent("auth:unauthorized", { detail: { status } })
        );
      } catch (e) {
        // ignore
      }
    }
    return Promise.reject(error);
  }
);

export default instance;
