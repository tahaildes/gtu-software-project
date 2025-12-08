// src/api/auth.ts
import api from "./axios"; // ortak instance

export type LoginPayload = { email: string; password: string };
export type LoginResponse = {
  token: string;
  user: { id: string; name: string; email: string };
  expiresIn?: number;
};

export async function loginRequest(
  payload: LoginPayload
): Promise<LoginResponse> {
  const res = await api.post("/users/login", payload);
  return res.data as LoginResponse;
}

export type RegisterPayloadToSend = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  department: string;
  classLevel?: string | null;
  phoneNumber?: string | null;
  profilePhotoUrl?: string | null;
  about?: string | null;
  verificationCode?: string | null;
};

export type RegisterResponse = {
  success: boolean;
  message: string;
  data?: any | null;
};

export async function registerRequest(
  payload: RegisterPayloadToSend
): Promise<RegisterResponse> {
  const res = await api.post("/users/create", payload);
  const data = res.data as RegisterResponse;
  if (data && data.success === false) {
    throw new Error(data.message || "Kayıt işlemi başarısız oldu.");
  }
  return data;
}

export type SendVerificationCodeResponse = {
  success: boolean;
  message: string;
  data?: { expiresInSeconds?: number } | null;
};

export async function sendVerificationCodeRequest(
  email: string
): Promise<SendVerificationCodeResponse> {
  const res = await api.post("/users/send-verification-code", { email });
  const data = res.data as SendVerificationCodeResponse;
  if (data && data.success === false) {
    throw new Error(data.message || "Doğrulama kodu gönderilemedi.");
  }
  return data;
}

export default {
  loginRequest,
  registerRequest,
  sendVerificationCodeRequest,
};
