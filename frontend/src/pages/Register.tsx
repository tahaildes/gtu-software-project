import FormInput from "../components/FormInput";
import { useRegister } from "../hooks/useRegister";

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
  } = useRegister();

  return (
    <div className="flex min-h-screen w-full flex-col bg-gray-50 dark:bg-gray-900">
      <main className="flex flex-1 items-center justify-center py-12 sm:py-16 lg:py-20">
        <div className="w-full max-w-md space-y-8 px-4">
          <h2 className="text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Register
          </h2>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email + Send Code */}
            <div className="relative">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
              >
                University Email
              </label>
              <FormInput
                id="email"
                name="email"
                type="email"
                placeholder="Enter your university email"
                value={formData.email}
                onChange={handleInputChange}
              >
                <button
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-sm font-semibold text-teal-600 hover:text-teal-700"
                  type="button"
                  onClick={handleSendCode}
                >
                  Send Code
                </button>
              </FormInput>
            </div>

            {/* Verification Code */}
            <div>
              <label
                htmlFor="verificationCode"
                className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
              >
                Verification Code
              </label>
              <FormInput
                id="verificationCode"
                name="verificationCode"
                type="text"
                placeholder="Enter verification code"
                value={formData.verificationCode}
                onChange={handleInputChange}
              />
            </div>

            {/* First + Last Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                >
                  First Name
                </label>
                <FormInput
                  id="firstName"
                  name="firstName"
                  type="text"
                  placeholder="First Name"
                  value={formData.firstName}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                >
                  Last Name
                </label>
                <FormInput
                  id="lastName"
                  name="lastName"
                  type="text"
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Faculty + Class Year (Yan yana) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="faculty"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                >
                  Faculty
                </label>
                <select
                  name="faculty"
                  value={formData.faculty}
                  onChange={handleInputChange}
                  className="block w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-3 focus:border-teal-600 focus:ring-2 focus:ring-teal-600 focus:outline-none"
                >
                  <option value="">Select Faculty</option>
                  <option value="muhendislik">Mühendislik Fakültesi</option>
                  <option value="iktisadi">
                    İktisadi ve İdari Bilimler Fakültesi
                  </option>
                  <option value="egitim">Eğitim Fakültesi</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="classYear"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                >
                  Class Year
                </label>
                <select
                  name="classYear"
                  value={formData.classYear}
                  onChange={handleInputChange}
                  className="block w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-3 focus:border-teal-600 focus:ring-2 focus:ring-teal-600 focus:outline-none"
                >
                  <option value="">Select Year</option>
                  <option value="1">1. Sınıf</option>
                  <option value="2">2. Sınıf</option>
                  <option value="3">3. Sınıf</option>
                  <option value="4">4. Sınıf</option>
                </select>
              </div>
            </div>

            {/* Password */}
            <div className="relative">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
              >
                Password
              </label>
              <FormInput
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
              >
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </FormInput>
            </div>

            {/* Repeat Password */}
            <div className="relative">
              <label
                htmlFor="repeatPassword"
                className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
              >
                Repeat Password
              </label>
              <FormInput
                id="repeatPassword"
                name="repeatPassword"
                type={showRepeatPassword ? "text" : "password"}
                placeholder="Repeat Password"
                value={formData.repeatPassword}
                onChange={handleInputChange}
              >
                <button
                  type="button"
                  onClick={() => setShowRepeatPassword(!showRepeatPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  {showRepeatPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </FormInput>
            </div>

            {/* Terms */}
            <div className="flex items-center">
              <input
                type="checkbox"
                name="termsAccepted"
                checked={formData.termsAccepted}
                onChange={handleInputChange}
                className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-600 dark:border-gray-600 dark:bg-gray-800"
              />
              <label className="ml-2 block text-sm text-gray-600 dark:text-gray-400">
                I agree to the{" "}
                <a
                  href="#"
                  className="font-medium text-teal-600 hover:underline"
                >
                  Terms of Use and Privacy Policy
                </a>
              </label>
            </div>

            <button
              type="submit"
              className="flex w-full justify-center rounded-lg bg-teal-600 px-4 py-3 text-base font-semibold text-white shadow-sm hover:bg-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              Register
            </button>
          </form>

          <div className="flex flex-col items-center justify-center text-center mt-4">
            <label className="block text-sm text-gray-600 dark:text-gray-200">
              Already have an account?
              <a
                href="/login"
                className="font-medium text-teal-600 hover:underline ml-1"
              >
                Login
              </a>
            </label>
          </div>
        </div>
      </main>
    </div>
  );
}
