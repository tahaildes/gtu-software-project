import { useState } from "react";
import { registerRequest, type RegisterPayload } from "../api/auth";

export function useRegister() {
  const [formData, setFormData] = useState<RegisterPayload>({
    email: "",
    verificationCode: "",
    firstName: "",
    lastName: "",
    faculty: "",
    classYear: "",
    password: "",
    repeatPassword: "",
    termsAccepted: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);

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

  const handleSendCode = () => {
    if (formData.email) {
      alert("Doğrulama kodu gönderildi!");
      // opsiyonel: email doğrulama API çağrısı buraya
    } else {
      alert("Lütfen email adresinizi girin.");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formData.password !== formData.repeatPassword) {
      alert("Şifreler eşleşmiyor!");
      return;
    }

    try {
      const res = await registerRequest(formData);
      alert("Kayıt başarılı!");
      console.log(res); // Backend'den gelen cevabı görmek için
    } catch (error: any) {
      alert(
        error.response?.data?.message ||
          error.message ||
          "Kayıt sırasında hata oluştu!"
      );
      console.error(error);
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
  };
}
