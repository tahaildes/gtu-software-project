// hooks/useRegister.tsx
import { useEffect, useRef, useState } from "react";
import { type RegisterPayloadToSend, registerRequest, sendVerificationCodeRequest, } from "../api/auth";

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

  // Field-specific validation errors
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    verificationCode?: string;
    firstName?: string;
    lastName?: string;
    faculty?: string;
    classYear?: string;
    password?: string;
    repeatPassword?: string;
    termsAccepted?: string;
  }>({});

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

    // Clear field-specific error when user starts typing
    if (fieldErrors[name as keyof typeof fieldErrors]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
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
      const ttl = res.data?.expiresInSeconds ?? 60;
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
    setFieldErrors({}); // Clear all field errors

    const errors: typeof fieldErrors = {};

    // Validate email
    if (formData.email) {
      const gtuEmailRegex = /^[A-Za-z0-9._%+-]+@gtu\.edu\.tr$/;
      if (!gtuEmailRegex.test(formData.email)) {
        errors.email = "Please enter a valid @gtu.edu.tr email address.";
      }
    } else {
      errors.email = "Email is required.";
    }

    // Validate verification code
    if (!formData.verificationCode) {
      errors.verificationCode = "Verification code is required.";
    }

    // Validate first name
    if (!formData.firstName) {
      errors.firstName = "First name is required.";
    }

    // Validate last name
    if (!formData.lastName) {
      errors.lastName = "Last name is required.";
    }

    // Validate department
    if (!formData.faculty) {
      errors.faculty = "Department is required.";
    }

    // Validate class year
    if (!formData.classYear) {
      errors.classYear = "Class year is required.";
    }

    // Validate password
    if (!formData.password) {
      errors.password = "Password is required.";
    }

    // Validate repeat password
    if (!formData.repeatPassword) {
      errors.repeatPassword = "Please repeat your password.";
    } else if (formData.password !== formData.repeatPassword) {
      errors.repeatPassword = "Passwords do not match.";
    }

    // Validate terms
    if (!formData.termsAccepted) {
      errors.termsAccepted = "You must accept the terms of use to register.";
    }

    // If there are any errors, set them and return
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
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
      await registerRequest(payloadToSend);

      // Kayıt başarılı → login sayfasına yönlendir
      setRegisterSuccess("User created successfully.");
    } catch (error: any) {
      // backend validasyon hataları burada yakalanır
      setRegisterError("Registration failed. Please try again.");
      console.error("register error:", error);
    }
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
    fieldErrors, // Field-specific validation errors
  };
}
