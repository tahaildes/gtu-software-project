// src/api/axios.ts
import axios from "axios";

const instance = axios.create({
  baseURL: "/api", // Vite proxy ayarlı olduğu için /api -> http://localhost:8080
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: local/session storage içindeki token'ı ekle
instance.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("auth_token") ?? sessionStorage.getItem("auth_token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default instance;
