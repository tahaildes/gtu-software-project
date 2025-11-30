// src/pages/Login.tsx
import React, { useState } from "react";
import { Eye, EyeOff, Link as LucideLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import PrivacyModal from "../components/PrivacyModal";

// forgot password
import ForgotPasswordModal from "../components/ForgotPasswordModal";
import { useForgotPassword } from "../hooks/useForgotPassword";

export default function CampusLinkLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // forgot password modal open
  const [forgotOpen, setForgotOpen] = useState(false);
  // controller (logic) for forgot password flow
  const forgotController = useForgotPassword();

  const auth = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await auth.login(email.trim(), password, rememberMe);
      navigate("/home");
    } catch (err: any) {
      console.error(err);
      const msg =
        err?.response?.data?.message ?? err?.message ?? "Login failed";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-bg dark:bg-bg-dark p-4 text-text dark:text-text-dark font-sans">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 text-primary">
            <LucideLink size={48} strokeWidth={1.5} />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-primary dark:text-text-dark">
            CampusLink
          </h1>
          <p className="mt-2 text-lg text-text dark:text-text-dark">
            Welcome back!
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="sr-only">
              GTU email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="GTU email"
              className="block w-full rounded-lg border border-border bg-surface text-text p-3 placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none dark:border-border-dark dark:bg-surface-dark dark:text-text-dark dark:placeholder:text-muted-dark sm:text-sm"
            />
          </div>

          <div className="relative">
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="block w-full rounded-lg border border-border bg-surface text-text p-3 pr-10 placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none dark:border-border-dark dark:bg-surface-dark dark:text-text-dark dark:placeholder:text-muted-dark sm:text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark"
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary dark:border-border-dark dark:bg-surface-dark"
              />
              <label
                htmlFor="remember-me"
                className="ml-2 block text-sm text-text dark:text-text-dark"
              >
                Remember me
              </label>
            </div>
            <div className="text-sm">
              {/* open forgot modal */}
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="font-medium text-primary hover:text-accent dark:text-primary-dark dark:hover:text-accent-dark"
              >
                Forgot password?
              </button>
            </div>
          </div>

          {error && <div className="text-red-600 text-sm">{error}</div>}

          <div>
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full justify-center rounded-lg bg-primary text-primary-contrast px-4 py-3 text-base font-semibold shadow-sm hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 dark:bg-primary-dark dark:hover:bg-accent-dark dark:text-primary-contrast"
            >
              {submitting ? "Logging in..." : "Log in"}
            </button>
          </div>
        </form>

        <div className="text-center text-sm">
          <p>
            Don't have an account?{" "}
            <a
              href="/register"
              className="font-medium text-primary hover:text-accent dark:text-primary-dark dark:hover:text-accent-dark"
            >
              Register
            </a>
          </p>
        </div>
      </div>

      <footer className="absolute bottom-4 text-center text-sm">
        <button
          type="button"
          onClick={() => setPrivacyOpen(true)}
          className="font-medium text-primary hover:text-accent dark:text-primary-dark dark:hover:text-accent-dark"
        >
          Privacy Policy
        </button>
      </footer>

      <PrivacyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />

      {/* Forgot password modal (controller: logic from hook) */}
      <ForgotPasswordModal
        isOpen={forgotOpen}
        onClose={() => {
          setForgotOpen(false);
          forgotController.resetAll();
        }}
        controller={forgotController}
      />
    </div>
  );
}
