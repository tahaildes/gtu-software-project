// src/api/forgotService.ts
import api from "./axios"; // ortak axios instance (tercih edilen)
import axios from "axios"; // sadece axios util'leri için (opsiyonel)

/** Response tipleri */
export type SendCodeResponse = {
  success?: boolean;
  message?: string;
  data?: any;
};
export type ResetResponse = { success?: boolean; message?: string; data?: any };

/** sendForgotCode: e-mail'e doğrulama kodu gönderir */
export async function sendForgotCode(email: string): Promise<SendCodeResponse> {
  try {
    const res = await api.post("/users/forgot/send-code", { email });
    const data = res.data as SendCodeResponse;

    // Eğer backend 200 dönüp success:false ile hata veriyorsa kontrol et
    if (data && data.success === false) {
      throw new Error(data.message || "Doğrulama kodu gönderilemedi.");
    }

    return data ?? { message: "OK" };
  } catch (err: any) {
    // İptal edilmiş isteği üst katmana bildir
    const isCanceled =
      err?.name === "CanceledError" ||
      err?.code === "ERR_CANCELED" ||
      err?.message === "request-cancelled" ||
      (axios.isAxiosError(err) && err.code === "ERR_CANCELED");

    if (isCanceled) throw new Error("request-cancelled");

    // Eğer axios error ise backend mesajını kullanmaya çalış
    if (axios.isAxiosError(err)) {
      const serverMsg =
        err.response?.data?.message ?? err.response?.data?.error ?? err.message;
      throw new Error(serverMsg ?? "İstek sırasında bir hata oluştu.");
    }

    throw err;
  }
}

/** resetPasswordRequest: kodla şifre sıfırlama */
export async function resetPasswordRequest(
  email: string,
  code: string,
  newPassword: string
): Promise<ResetResponse> {
  try {
    const res = await api.post("/users/forgot/reset", {
      email,
      code,
      newPassword,
    });

    const data = res.data as ResetResponse;

    if (data && data.success === false) {
      throw new Error(data.message || "Şifre sıfırlama başarısız.");
    }

    return data ?? { message: "OK" };
  } catch (err: any) {
    const isCanceled =
      err?.name === "CanceledError" ||
      err?.code === "ERR_CANCELED" ||
      err?.message === "request-cancelled" ||
      (axios.isAxiosError(err) && err.code === "ERR_CANCELED");

    if (isCanceled) throw new Error("request-cancelled");

    if (axios.isAxiosError(err)) {
      const serverMsg =
        err.response?.data?.message ?? err.response?.data?.error ?? err.message;
      throw new Error(serverMsg ?? "İstek sırasında bir hata oluştu.");
    }

    throw err;
  }
}

export default {
  sendForgotCode,
  resetPasswordRequest,
};
