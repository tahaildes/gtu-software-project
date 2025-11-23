// src/pages/Login.tsx
import React, { useState } from "react";
import { Eye, EyeOff, Link as LucideLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function CampusLinkLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const auth = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await auth.login(email.trim(), password, rememberMe);
      // başarılı -> dashboard'a yönlendir
      navigate("/home");
    } catch (err: any) {
      console.error(err);
      // server'dan dönen hata mesajı varsa göster
      const msg =
        err?.response?.data?.message ?? err?.message ?? "Login failed";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword((s) => !s);
  };

  return (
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
              <a
                href="#"
                className="font-medium text-teal-600 hover:text-teal-500"
              >
                Forgot password?
              </a>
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
        <a href="#" className="font-medium text-teal-600 hover:text-teal-500">
          Privacy Policy
        </a>
      </footer>
    </div>
  );
}

// src/pages/Login.tsx
import React, { useState } from "react";
import { Eye, EyeOff, Link as LucideLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import FormInput from "../components/FormInput";

export default function CampusLinkLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
          {/* Email */}
          <FormInput
            id="email"
            name="email"
            type="email"
            placeholder="GTU email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {/* Password */}
          <FormInput
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          >
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </FormInput>

          {/* Remember Me + Forgot Password */}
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
              <a
                href="#"
                className="font-medium text-teal-600 hover:text-teal-500"
              >
                Forgot password?
              </a>
            </div>
          </div>

          {/* Error */}
          {error && <div className="text-red-600 text-sm">{error}</div>}

          {/* Submit */}
          <div>
            <button
              type="submit"
              disabled={submitting}
              className="group relative flex w-full justify-center rounded-lg border border-transparent bg-teal-600 px-4 py-3 text-base font-bold text-white hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 dark:focus:ring-offset-gray-900 disabled:opacity-60"
            >
              {submitting ? "Logging in..." : "Log in"}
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
        <a href="#" className="font-medium text-teal-600 hover:text-teal-500">
          Privacy Policy
        </a>
      </footer>
    </div>
  );
}
