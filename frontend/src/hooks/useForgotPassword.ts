// src/hooks/useForgotPassword.ts
import { useEffect, useRef, useState } from "react";
import { sendForgotCode, resetPasswordRequest } from "../api/forgotService";

export type Stage = "request" | "verify" | "reset";

export function useForgotPassword(opts?: {
  codeLength?: number;
  sendFn?: (email: string) => Promise<any>;
  resetFn?: (email: string, code: string, newPassword: string) => Promise<any>;
}) {
  const CODE_LENGTH = opts?.codeLength ?? 6;
  const sendFn = opts?.sendFn ?? sendForgotCode;
  const resetFn = opts?.resetFn ?? resetPasswordRequest;

  const [email, setEmail] = useState("");
  const [stage, setStage] = useState<Stage>("request");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false); // used if you add a verify endpoint
  const [resetting, setResetting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [codeArr, setCodeArr] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // reset when leaving modal externally if needed
  function resetAll() {
    setEmail("");
    setStage("request");
    setSending(false);
    setVerifying(false);
    setResetting(false);
    setCooldown(0);
    setCodeArr(Array(CODE_LENGTH).fill(""));
    setNewPassword("");
    setConfirmPassword("");
    setError(null);
    setInfo(null);
  }

  // cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const codeString = () => codeArr.join("");

  // Validate email quick helper
  const isValidEmail = (e: string) =>
    !!e && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

  async function sendCode() {
    setError(null);
    setInfo(null);
    if (!isValidEmail(email)) {
      setError("Please enter a valid email.");
      return;
    }
    if (sending || cooldown > 0) return;

    setSending(true);
    try {
      await sendFn(email);
      setStage("verify");
      setInfo("Verification code sent. Check your mailbox.");
      setCooldown(60);
      // focus first input
      setTimeout(() => inputsRef.current[0]?.focus(), 80);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ?? err?.message ?? "Failed to send code."
      );
    } finally {
      setSending(false);
    }
  }

  function setCodeAt(idx: number, value: string) {
    setCodeArr((prev) => {
      const copy = [...prev];
      copy[idx] = value;
      return copy;
    });
  }

  // If you want a separate verify endpoint, add it (here we just advance stage)
  async function verifyCode() {
    setError(null);
    setInfo(null);
    const code = codeString();
    if (code.length !== CODE_LENGTH || /\D/.test(code)) {
      setError("Please enter the full code.");
      return;
    }
    setVerifying(true);
    try {
      // Optionally call verify endpoint here.
      // Example: await verifyCodeFn(email, code)
      setStage("reset");
      setInfo("Code verified — enter a new password.");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ?? err?.message ?? "Verification failed."
      );
    } finally {
      setVerifying(false);
    }
  }

  async function resetPassword() {
    setError(null);
    setInfo(null);
    if (!newPassword) {
      setError("Please enter a new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setResetting(true);
    try {
      await resetFn(email, codeString(), newPassword);
      setInfo("Password reset successful. You can now log in.");
      // reset all or keep stage as desired
    } catch (err: any) {
      setError(
        err?.response?.data?.message ??
          err?.message ??
          "Failed to reset password."
      );
    } finally {
      setResetting(false);
    }
  }

  // handlers for keyboard behavior in code inputs
  function handleCodeKey(
    e: React.KeyboardEvent<HTMLInputElement>,
    idx: number
  ) {
    const target = e.currentTarget;
    if (e.key === "Backspace") {
      if (target.value === "") {
        const prev = inputsRef.current[idx - 1];
        if (prev) {
          prev.value = "";
          prev.focus();
          setCodeAt(idx - 1, "");
        }
      } else {
        target.value = "";
        setCodeAt(idx, "");
      }
      return;
    }
    if (e.key === "ArrowLeft") {
      inputsRef.current[Math.max(0, idx - 1)]?.focus();
      return;
    }
    if (e.key === "ArrowRight") {
      inputsRef.current[Math.min(CODE_LENGTH - 1, idx + 1)]?.focus();
      return;
    }
    if (e.key.length === 1 && /\d/.test(e.key)) {
      setTimeout(
        () => inputsRef.current[Math.min(CODE_LENGTH - 1, idx + 1)]?.focus(),
        0
      );
    }
  }

  function handleCodeChange(
    e: React.ChangeEvent<HTMLInputElement>,
    idx: number
  ) {
    const val = e.target.value.replace(/\D/g, "").slice(0, 1);
    setCodeAt(idx, val);
    e.target.value = val; // ensure single character visible
    if (val && idx < CODE_LENGTH - 1) inputsRef.current[idx + 1]?.focus();
  }

  return {
    // state
    email,
    setEmail,
    stage,
    setStage,
    sending,
    verifying,
    resetting,
    cooldown,
    codeArr,
    inputsRef,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    error,
    info,
    CODE_LENGTH,
    // actions
    resetAll,
    sendCode,
    verifyCode,
    resetPassword,
    handleCodeChange,
    handleCodeKey,
  } as const;
}
