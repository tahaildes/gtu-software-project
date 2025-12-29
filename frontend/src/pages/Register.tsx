// src/pages/Register.tsx
import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FormInput from "../components/FormInput";
import { useRegister } from "../hooks/useRegister";
import PrivacyModal from "../components/PrivacyModal";

export default function Register() {
  const {
    formData,
    showPassword,
    showRepeatPassword,
    setShowPassword,
    setShowRepeatPassword,
    handleInputChange,
    handleSendCode,
    handleSubmit,
    isSendingCode,
    codeSent,
    cooldown,
    sendError,
    sendSuccess,
    registerError,
    registerSuccess,
    fieldErrors,
  } = useRegister();

  const navigate = useNavigate();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const isPasswordVisible = showPassword || showRepeatPassword;
  const togglePasswordVisibility = () => {
    const nextValue = !isPasswordVisible;
    setShowPassword(nextValue);
    setShowRepeatPassword(nextValue);
  };

  // Auto-redirect to login on successful registration
  useEffect(() => {
    if (registerSuccess) {
      toast.success(registerSuccess);
      // Redirect after a short delay to let user see the toast
      setTimeout(() => {
        navigate("/login");
      }, 750);
    }
  }, [registerSuccess, navigate]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-bg dark:bg-bg-dark">
      <main className="flex flex-1 items-center justify-center py-12 sm:py-16 lg:py-20">
        <div className="w-full max-w-md space-y-8 px-4">
          <h2 className="text-center text-3xl font-bold tracking-tight text-text dark:text-text-dark">
            Register
          </h2>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email + Send Code */}
            <div className="relative">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-text dark:text-text-dark mb-1"
              >
                University Email
              </label>

              <div className="relative">
                <FormInput
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your university email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="pr-28 border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-text dark:text-text-dark rounded-lg p-2"
                />

                <button
                  type="button"
                  onClick={handleSendCode}
                  disabled={isSendingCode || cooldown > 0}
                  className={`absolute right-1 top-1/2 -translate-y-1/2 rounded-md px-3 py-1 text-sm font-semibold
                  ${isSendingCode || cooldown > 0
                      ? "bg-surface text-muted cursor-not-allowed dark:bg-surface-dark dark:text-muted-dark"
                      : "bg-primary text-primary-contrast hover:bg-accent dark:bg-primary-dark dark:hover:bg-accent-dark"
                    }
                `}
                >
                  {(() => {
                    if (isSendingCode) return "Sending...";
                    if (cooldown > 0) return `Wait ${cooldown}s`;
                    if (codeSent) return "Resend";
                    return "Send Code";
                  })()}
                </button>
              </div>

              <p className="mt-1 text-xs text-muted dark:text-muted-dark">
                Use your GTÜ email (example@gtu.edu.tr). We will send a
                verification code.
              </p>
              {sendError && (
                <p className="mt-1 text-xs text-red-500">{sendError}</p>
              )}
              {!sendError && sendSuccess && (
                <p className="mt-1 text-xs text-[#469088]">{sendSuccess}</p>
              )}
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-500">{fieldErrors.email}</p>
              )}
            </div>

            {/* Verification Code */}
            <div>
              <label
                htmlFor="verificationCode"
                className="block text-sm font-medium text-text dark:text-text-dark mb-1"
              >
                Verification Code
              </label>
              <FormInput
                id="verificationCode"
                name="verificationCode"
                type="text"
                placeholder="Enter verification code"
                value={formData.verificationCode ?? ""}
                onChange={handleInputChange}
                className="border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-text dark:text-text-dark rounded-lg p-2 w-full"
              />
              {fieldErrors.verificationCode && (
                <p className="mt-1 text-xs text-red-500">{fieldErrors.verificationCode}</p>
              )}
            </div>

            {/* First + Last Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(["firstName", "lastName"] as const).map((field) => (
                <div key={field}>
                  <label
                    htmlFor={field}
                    className="block text-sm font-medium text-text dark:text-text-dark mb-1"
                  >
                    {field === "firstName" ? "First Name" : "Last Name"}
                  </label>
                  <FormInput
                    id={field}
                    name={field}
                    type="text"
                    placeholder={
                      field === "firstName" ? "First Name" : "Last Name"
                    }
                    value={formData[field]}
                    onChange={handleInputChange}
                    className="border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-text dark:text-text-dark rounded-lg p-2 w-full"
                  />
                  {fieldErrors[field] && (
                    <p className="mt-1 text-xs text-red-500">{fieldErrors[field]}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Department + Class Year */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="faculty"
                  className="block text-sm font-medium text-text dark:text-text-dark mb-1"
                >
                  Department
                </label>
                <select
                  name="faculty"
                  value={formData.faculty}
                  onChange={handleInputChange}
                  className="block w-full rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark p-3 text-text dark:text-text-dark focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="">Select Department</option>

                  {/* Engineering Faculty */}
                  <optgroup label="Engineering">
                    <option value="Aeronautical Engineering">Aeronautical Engineering</option>
                    <option value="Bioengineering">Bioengineering</option>
                    <option value="Chemical Engineering">Chemical Engineering</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                    <option value="Computer Engineering">Computer Engineering</option>
                    <option value="Electronics Engineering">Electronics Engineering</option>
                    <option value="Environmental Engineering">Environmental Engineering</option>
                    <option value="Geomatics Engineering">Geomatics Engineering</option>
                    <option value="Industrial Engineering">Industrial Engineering</option>
                    <option value="Materials Science and Engineering">Materials Science and Engineering</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                  </optgroup>

                  {/* Science Faculty */}
                  <optgroup label="Science">
                    <option value="Chemistry">Chemistry</option>
                    <option value="Data Science and Analytics">Data Science and Analytics</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Molecular Biology and Genetics">Molecular Biology and Genetics</option>
                    <option value="Physics">Physics</option>
                  </optgroup>

                  {/* Business Administration Faculty */}
                  <optgroup label="Business Administration">
                    <option value="Business Administration">Business Administration</option>
                    <option value="Economics">Economics</option>
                    <option value="Management Information Systems">Management Information Systems</option>
                  </optgroup>

                  {/* Architecture Faculty */}
                  <optgroup label="Architecture">
                    <option value="Architecture">Architecture</option>
                    <option value="Industrial Design">Industrial Design</option>
                    <option value="Urban and Regional Planning">Urban and Regional Planning</option>
                  </optgroup>
                </select>
                {fieldErrors.faculty && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.faculty}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="classYear"
                  className="block text-sm font-medium text-text dark:text-text-dark mb-1"
                >
                  Class Year
                </label>
                <select
                  name="classYear"
                  value={formData.classYear}
                  onChange={handleInputChange}
                  className="block w-full rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark p-3 text-text dark:text-text-dark focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="">Select Year</option>
                  <option value="Preparatory">Preparatory (English Prep)</option>
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                  <option value="Extension">Extension Year</option>
                </select>
                {fieldErrors.classYear && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.classYear}</p>
                )}
              </div>
            </div>

            {/* Password */}
            <div className="relative">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-text dark:text-text-dark mb-1"
              >
                Password
              </label>
              <div className="relative">
                <FormInput
                  id="password"
                  name="password"
                  type={isPasswordVisible ? "text" : "password"}
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-text dark:text-text-dark pr-10 rounded-lg p-2 w-full"
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark"
                >
                  {isPasswordVisible ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-500">{fieldErrors.password}</p>
              )}
            </div>

            {/* Repeat Password */}
            <div className="relative">
              <label
                htmlFor="repeatPassword"
                className="block text-sm font-medium text-text dark:text-text-dark mb-1"
              >
                Repeat Password
              </label>
              <div className="relative">
                <FormInput
                  id="repeatPassword"
                  name="repeatPassword"
                  type={isPasswordVisible ? "text" : "password"}
                  placeholder="Repeat Password"
                  value={formData.repeatPassword}
                  onChange={handleInputChange}
                  className="border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-text dark:text-text-dark pr-10 rounded-lg p-2 w-full"
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark"
                >
                  {isPasswordVisible ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>
              {fieldErrors.repeatPassword && (
                <p className="mt-1 text-xs text-red-500">{fieldErrors.repeatPassword}</p>
              )}
            </div>

            {/* Terms */}
            <div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="termsAccepted"
                  checked={formData.termsAccepted}
                  onChange={handleInputChange}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary dark:border-border-dark dark:bg-surface-dark"
                />
                <label className="ml-2 block text-sm text-text dark:text-text-dark">
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={() => setPrivacyOpen(true)}
                    className="font-medium text-primary hover:underline"
                  >
                    Terms of Use and Privacy Policy
                  </button>
                </label>
              </div>
              {fieldErrors.termsAccepted && (
                <p className="mt-1 text-xs text-red-500">{fieldErrors.termsAccepted}</p>
              )}
            </div>

            <button
              type="submit"
              className="flex w-full justify-center rounded-lg bg-primary text-primary-contrast px-4 py-3 text-base font-semibold shadow-sm hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Register
            </button>
            {registerError && (
              <p className="text-sm text-red-500">{registerError}</p>
            )}
          </form>

          <div className="flex flex-col items-center justify-center text-center mt-4">
            <p className="block text-sm text-text dark:text-text-dark">
              Already have an account?{" "}
              <a
                href="/login"
                className="font-medium text-primary hover:underline"
              >
                Login
              </a>
            </p>
          </div>
        </div>
      </main>

      <PrivacyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />
    </div>
  );
}
