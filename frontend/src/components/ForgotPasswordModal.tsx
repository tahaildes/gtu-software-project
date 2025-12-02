// src/components/ForgotPasswordModal.tsx
import React from "react";

type Controller = ReturnType<
  typeof import("../hooks/useForgotPassword").useForgotPassword
>;

type Props = {
  isOpen: boolean;
  onClose: () => void;
  controller: Controller;
};

export default function ForgotPasswordModal({
  isOpen,
  onClose,
  controller,
}: Props) {
  if (!isOpen) return null;

  const {
    email,
    setEmail,
    stage,
    sending,
    verifying,
    resetting,
    cooldown,
    codeArr,
    inputsRef,
    newPassword,
    confirmPassword,
    setNewPassword,
    setConfirmPassword,
    error,
    info,
    CODE_LENGTH,
    sendCode,
    verifyCode,
    resetPassword,
    handleCodeChange,
    handleCodeKey,
  } = controller;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl bg-bg dark:bg-bg-dark text-text dark:text-text-dark rounded-lg shadow-lg overflow-auto max-h-[90vh]">
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-primary dark:text-text-dark">
                Forgot Password
              </h3>
              <p className="mt-1 text-sm text-muted dark:text-muted-dark">
                Enter your GTU email to receive a verification code.
              </p>
            </div>

            <div className="ml-auto">
              <button
                onClick={onClose}
                className="text-text dark:text-text-dark rounded-md px-2 py-1 hover:bg-surface dark:hover:bg-surface-dark"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            {stage === "request" && (
              <div className="space-y-4">
                <label className="block text-sm font-medium text-text dark:text-text-dark">
                  GTU Email
                </label>
                <div className="flex gap-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your university email"
                    className="flex-1 rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark px-4 py-3 text-text dark:text-text-dark placeholder:text-muted dark:placeholder:text-muted-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={sendCode}
                    disabled={sending || cooldown > 0}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                      sending || cooldown > 0
                        ? "bg-surface text-muted cursor-not-allowed dark:bg-surface-dark dark:text-muted-dark border border-border dark:border-border-dark"
                        : "bg-primary text-primary-contrast hover:bg-accent dark:bg-primary-dark dark:hover:bg-accent-dark"
                    }`}
                  >
                    {sending
                      ? "Sending..."
                      : cooldown > 0
                      ? `Wait ${cooldown}s`
                      : "Send Code"}
                  </button>
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                {info && <p className="text-sm text-green-600">{info}</p>}
              </div>
            )}

            {stage === "verify" && (
              <div className="space-y-4">
                <p className="text-sm text-muted dark:text-muted-dark text-center">
                  A 6-digit code was sent to <strong>{email}</strong>. Enter it
                  below.
                </p>

                <fieldset className="flex justify-center gap-3">
                  {Array.from({ length: CODE_LENGTH }).map((_, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        inputsRef.current = inputsRef.current ?? [];
                        inputsRef.current[i] = el;
                      }}
                      // TS artık kabul eder
                      value={codeArr[i]}
                      onChange={(e) => handleCodeChange(e, i)}
                      onKeyDown={(e) => handleCodeKey(e, i)}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      className="flex h-14 w-12 items-center justify-center rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-center text-xl font-medium text-text dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary"
                      aria-label={`Code digit ${i + 1}`}
                    />
                  ))}
                </fieldset>

                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      // allow parent to go back to request (we can't call parent's resetAll from here)
                      // but we can call controller's function: setStage is not exposed here; if needed expose in hook.
                      // For now we'll call window.history or instruct parent to re-open; best is to expose setStage in controller.
                      // (Assuming controller includes setStage; if not, we can extend hook.)
                      // using (controller as any).setStage("request")
                      (controller as any).setStage?.("request");
                      (controller as any).setCodeArr?.(
                        Array(CODE_LENGTH).fill("")
                      );
                    }}
                    className="text-sm text-muted hover:underline"
                  >
                    Edit email
                  </button>

                  <button
                    type="button"
                    onClick={verifyCode}
                    disabled={verifying}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                      verifying
                        ? "bg-surface text-muted cursor-not-allowed"
                        : "bg-primary text-primary-contrast hover:bg-accent dark:bg-primary-dark dark:hover:bg-accent-dark"
                    }`}
                  >
                    {verifying ? "Verifying..." : "Verify Code"}
                  </button>
                </div>

                {error && (
                  <p className="text-sm text-red-600 text-center">{error}</p>
                )}
                {info && (
                  <p className="text-sm text-green-600 text-center">{info}</p>
                )}

                <p className="mt-2 text-xs text-muted dark:text-muted-dark text-center">
                  Didn't receive?{" "}
                  <button
                    onClick={sendCode}
                    className="text-primary hover:underline"
                  >
                    Resend
                  </button>
                </p>
              </div>
            )}

            {stage === "reset" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text dark:text-text-dark">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark px-4 py-3 text-text dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text dark:text-text-dark">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark px-4 py-3 text-text dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => (controller as any).setStage?.("verify")}
                    className="text-sm text-muted hover:underline"
                  >
                    Back
                  </button>

                  <button
                    type="button"
                    onClick={resetPassword}
                    disabled={resetting}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                      resetting
                        ? "bg-surface text-muted cursor-not-allowed"
                        : "bg-primary text-primary-contrast hover:bg-accent dark:bg-primary-dark dark:hover:bg-accent-dark"
                    }`}
                  >
                    {resetting ? "Resetting..." : "Reset Password"}
                  </button>
                </div>

                {error && <p className="text-sm text-red-600">{error}</p>}
                {info && <p className="text-sm text-green-600">{info}</p>}
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <button
              onClick={onClose}
              className="text-sm text-muted hover:underline"
            >
              Close
            </button>

            <div className="text-sm text-muted dark:text-muted-dark">
              Need help?{" "}
              <a
                href="mailto:support@campuslink.com"
                className="text-accent hover:underline dark:text-accent-dark"
              >
                support@campuslink.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
