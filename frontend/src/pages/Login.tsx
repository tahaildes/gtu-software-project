// src/pages/Login.tsx
import React, { useState, useEffect } from "react";
import { Eye, EyeOff, Link as LucideLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ForgotPasswordModal from "../components/ForgotPasswordModal";
import { useForgotPassword } from "../hooks/useForgotPassword";
import PrivacyModal from "../components/PrivacyModal"; // <-- import ettim

export default function CampusLinkLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const auth = useAuth();
  const navigate = useNavigate();

  // forgot modal state + controller
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const forgotController = useForgotPassword();

  // privacy modal state
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  // Eğer kullanıcı zaten login ise, role'e göre yönlendir
  useEffect(() => {
    if (auth.user) {
      // Admin users go to /admin, regular users go to /home
      const redirectPath = auth.user.role === "ADMIN" ? "/admin" : "/home";
      navigate(redirectPath, { replace: true });
    }
  }, [auth.user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await auth.login(email.trim(), password, rememberMe);
      // Login successful - useEffect will handle the redirect based on user role
      // Since auth.login updates the user state, the useEffect above will trigger
    } catch (err: any) {
      console.error(err);
      const msg =
        err?.response?.data?.message ?? err?.message ?? "Login failed";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const togglePasswordVisibility = () => setShowPassword((s) => !s);

  return (
    <>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4 font-sans text-gray-900 dark:text-gray-50">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 text-teal-600">
              <LucideLink size={48} strokeWidth={1.5} />
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-teal-700 dark:text-gray-50">
              CampusLink
            </h1>
            <p className="mt-2 text-lg text-gray-900 dark:text-gray-50">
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
                className="relative block w-full appearance-none rounded-lg border border-gray-300 bg-white px-3 py-3 text-gray-900 placeholder-gray-400 focus:z-10 focus:border-teal-600 focus:outline-none focus:ring-teal-600 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-50 dark:placeholder-gray-500 sm:text-sm"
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
                className="relative block w-full appearance-none rounded-lg border border-gray-300 bg-white px-3 py-3 pr-10 text-gray-900 placeholder-gray-400 focus:z-10 focus:border-teal-600 focus:outline-none focus:ring-teal-600 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-50 dark:placeholder-gray-500 sm:text-sm"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                aria-label={showPassword ? "Hide password" : "Show password"}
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
                  className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-600 dark:border-gray-600 dark:bg-gray-800"
                />
                <label
                  htmlFor="remember-me"
                  className="ml-2 block text-sm text-gray-900 dark:text-gray-50"
                >
                  Remember me
                </label>
              </div>
              <div className="text-sm">
                {/* changed to button to prevent navigation reload */}
                <button
                  type="button"
                  onClick={() => setIsForgotOpen(true)}
                  className="font-medium text-teal-600 hover:text-teal-500"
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
                className="group relative flex w-full justify-center rounded-lg border border-transparent bg-teal-600 px-4 py-3 text-base font-bold text-white hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 dark:focus:ring-offset-gray-900 disabled:opacity-60"
              >
                {submitting ? "Logging in..." : "Log in"}
              </button>
            </div>

            <div className="mt-3">
              <button
                type="button"
                onClick={() => navigate("/home")}
                className="group relative flex w-full justify-center rounded-lg border border-teal-600 bg-white px-4 py-3 text-base font-semibold text-teal-600 hover:bg-teal-50 dark:bg-gray-800 dark:text-teal-300 dark:border-teal-500 dark:hover:bg-gray-700"
              >
                Explore
              </button>
            </div>
          </form>

          <div className="text-center text-sm text-gray-900 dark:text-gray-50">
            <p>
              Don't have an account?{" "}
              <a
                href="/register"
                className="font-medium text-teal-600 hover:text-teal-500"
              >
                Register
              </a>
            </p>
          </div>
        </div>

        <footer className="absolute bottom-4 text-center text-sm text-gray-900 dark:text-gray-50">
          <button
            type="button"
            onClick={() => setIsPrivacyOpen(true)} // <-- burada modal açılıyor
            className="font-medium text-teal-600 hover:text-teal-500"
          >
            Privacy Policy
          </button>
        </footer>
      </div>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        controller={forgotController as any}
      />

      {/* Privacy Modal */}
      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
    </>
  );
}
