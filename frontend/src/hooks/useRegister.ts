// hooks/useRegister.tsx
import { useState, useEffect, useRef } from "react";
import {
  registerRequest,
  sendVerificationCodeRequest,
  type RegisterPayloadToSend,
} from "../api/auth";

export type LocalRegisterForm = {
  email: string;
  verificationCode?: string;
  firstName: string;
  lastName: string;
  faculty: string;
  classYear: string;
  password: string;
  repeatPassword: string;
  termsAccepted: boolean;
  phoneNumber?: string;
  profilePhotoUrl?: string;
  about?: string;
};

export function useRegister() {
  const [formData, setFormData] = useState<LocalRegisterForm>({
    email: "",
    verificationCode: "",
    firstName: "",
    lastName: "",
    faculty: "",
    classYear: "",
    password: "",
    repeatPassword: "",
    termsAccepted: false,
    phoneNumber: "",
    profilePhotoUrl: "",
    about: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);

  // Verification code states
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState<number>(0); // seconds
  const cooldownRef = useRef<number | null>(null);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState<string | null>(null);

  useEffect(() => {
    // cleanup on unmount
    return () => {
      if (cooldownRef.current) {
        window.clearInterval(cooldownRef.current);
        cooldownRef.current = null;
      }
    };
  }, []);

  const startCooldown = (seconds: number) => {
    setCooldown(seconds);
    if (cooldownRef.current) window.clearInterval(cooldownRef.current);
    cooldownRef.current = window.setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          if (cooldownRef.current) {
            window.clearInterval(cooldownRef.current);
            cooldownRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000) as unknown as number;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, type } = e.target;
    const value =
      type === "checkbox"
        ? (e.target as HTMLInputElement).checked
        : e.target.value;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Yeni: backende email gönderip verification code isteği atar
  const handleSendCode = async () => {
    setSendError(null);
    setSendSuccess(null);

    if (!formData.email) {
      setSendError("Please enter your email address first.");
      return;
    }

    const gtuEmailRegex = /^[A-Za-z0-9._%+-]+@gtu\.edu\.tr$/;
    if (!gtuEmailRegex.test(formData.email)) {
      setSendError("Please enter a valid @gtu.edu.tr email address.");
      return;
    }

    try {
      setIsSendingCode(true);
      // çağrı: sendVerificationCodeRequest
      const res = await sendVerificationCodeRequest(formData.email);

      // backend başarılıysa res.message gösterilir, data içinde TTL olabilir
      setCodeSent(true);
      setSendSuccess("Verification code sent.");

      // Eğer backend data.expiresInSeconds verdiyse cooldown'u ona göre başlat, yoksa 60s default
      const ttl = res.data?.expiresInSeconds ?? 900;
      startCooldown(ttl);
    } catch (err: any) {
      console.error("send-code error:", err);
      setSendError("Failed to send verification code. Please try again.");
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRegisterError(null);
    setRegisterSuccess(null);

    // Client-side kontroller
    if (!formData.termsAccepted) {
      setRegisterError("You must accept the terms of use to register.");
      return;
    }

    if (formData.password !== formData.repeatPassword) {
      setRegisterError("Passwords do not match.");
      return;
    }

    const gtuEmailRegex = /^[A-Za-z0-9._%+-]+@gtu\.edu\.tr$/;
    if (!gtuEmailRegex.test(formData.email)) {
      setRegisterError("Please enter a valid @gtu.edu.tr email address.");
      return;
    }

    if (!formData.verificationCode) {
      setRegisterError("Please enter the verification code sent to your email.");
      return;
    }

    const payloadToSend: RegisterPayloadToSend = {
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName,
      department: formData.faculty,
      classLevel: formData.classYear || undefined,
      phoneNumber: formData.phoneNumber || undefined,
      profilePhotoUrl: formData.profilePhotoUrl || undefined,
      about: formData.about || undefined,
      verificationCode: formData.verificationCode || undefined, // burada gönderiyoruz
    };

    try {
      const res = await registerRequest(payloadToSend);

      // Kayıt başarılı → login sayfasına yönlendir
      setRegisterSuccess("User created successfully.");
    } catch (error: any) {
      // backend validasyon hataları burada yakalanır
      setRegisterError("Registration failed. Please try again.");
      console.error("register error:", error);
    }
  };

  const clearRegisterSuccess = () => {
    setRegisterSuccess(null);
  };

  return {
    formData,
    showPassword,
    showRepeatPassword,
    setShowPassword,
    setShowRepeatPassword,
    handleInputChange,
    handleSendCode,
    handleSubmit,
    // verification UI için
    isSendingCode,
    codeSent,
    sendError,
    sendSuccess,
    cooldown, // seconds remaining
    registerError,
    registerSuccess,
    clearRegisterSuccess,
  };
}
