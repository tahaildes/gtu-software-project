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

export default instance;
