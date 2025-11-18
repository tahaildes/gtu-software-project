import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:8080/api",
  withCredentials: false,
});

// Login
export type LoginPayload = { email: string; password: string };
export type LoginResponse = {
  token: string;
  user: { id: string; name: string; email: string };
  expiresIn?: number;
};
export async function loginRequest(
  payload: LoginPayload
): Promise<LoginResponse> {
  const res = await api.post("/auth/login", payload);
  return res.data as LoginResponse;
}

// Register
export type RegisterPayload = {
  repeatPassword: string | boolean;
  email: string;
  verificationCode: string;
  firstName: string;
  lastName: string;
  faculty: string;
  classYear: string;
  password: string;
  termsAccepted: boolean;
};

export type RegisterResponse = {
  success: boolean;
  message: string;
};

export async function registerRequest(
  payload: RegisterPayload
): Promise<RegisterResponse> {
  const res = await api.post("/auth/register", payload);
  return res.data as RegisterResponse;
}

// Me endpoint
export async function meRequest(token: string) {
  const res = await api.get("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}
