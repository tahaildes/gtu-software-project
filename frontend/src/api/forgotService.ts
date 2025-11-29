// src/api/forgotService.ts
import { api } from "./auth";
// (auth.ts içinde `export const api = axios.create(...)` olduğu için bu şekilde import ediyorsun)

export type SendCodeResponse = { message?: string };
export type ResetResponse = { message?: string };

export async function sendForgotCode(email: string): Promise<SendCodeResponse> {
  const res = await api.post("/users/forgot/send-code", { email });
  const data = res.data;

  if (data && data.success === false) {
    throw new Error(data.message || "Doğrulama kodu gönderilemedi.");
  }

  return data;
}

export async function resetPasswordRequest(
  email: string,
  code: string,
  newPassword: string
): Promise<ResetResponse> {
  const res = await api.post("/users/forgot/reset", {
    email,
    code,
    newPassword,
  });

  const data = res.data;

  if (data && data.success === false) {
    throw new Error(data.message || "Şifre sıfırlama başarısız.");
  }

  return data;
}
