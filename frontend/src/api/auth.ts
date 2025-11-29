// src/api/auth.ts
import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:8080/api",
  withCredentials: false,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Response interceptor: backend'in message alanını normalize edip hata olarak fırlatır
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.data) {
      const data = error.response.data;
      // Eğer backend özel bir mesaj veriyorsa onu kullan
      if (data.message) return Promise.reject(new Error(data.message));
      // Bazı backend'ler { success:false, message:string } ile dönebilir ve 200 dönebilir
      if (data.success === false && data.message)
        return Promise.reject(new Error(data.message));
    }
    return Promise.reject(error);
  }
);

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
  const res = await api.post("/users/login", payload);
  return res.data as LoginResponse;
}

// Register (verificationCode opsiyonel eklendi)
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

// Backend response shape: { success: boolean; message: string; data?: any|null }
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

  // Bazı back-end'ler 200 dönüp success:false ile cevap verebilir => burada kontrol ediyoruz
  if (data && data.success === false) {
    throw new Error(data.message || "Kayıt işlemi başarısız oldu.");
  }

  return data;
}

// Yeni: verification code gönderme isteği
export type SendVerificationCodeResponse = {
  success: boolean;
  message: string;
  data?: { expiresInSeconds?: number } | null;
};

/**
 * POST /users/send-verification-code
 * body: { email: string }
 *
 * Eğer backend'de rota farklıysa bu string'i değiştir.
 */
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

// Me endpoint
export async function meRequest(token: string) {
  const res = await api.get("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export default api;
