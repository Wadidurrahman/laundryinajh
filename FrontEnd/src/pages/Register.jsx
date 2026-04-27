import React, { useState } from "react";
import AuthService from "../utils/authService";
import { Eye, EyeOff, User, Phone, Mail, Lock } from "lucide-react";

const InputField = React.memo(({ name, type = "text", placeholder, icon: Icon, error, value, onChange }) => (
  <div className="flex flex-col">
    <div className="relative">
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
        <Icon className="w-4 h-4" />
      </div>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full pl-10 pr-4 py-2 border ${
          error ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"
        } rounded-lg focus:ring-2 focus:border-transparent transition-all text-sm shadow-sm placeholder:text-gray-400 focus:outline-none`}
      />
    </div>
    {error && <div className="text-red-500 text-xs mt-1 ml-1 font-medium">{error[0]}</div>}
  </div>
));

const PasswordField = React.memo(({ name, placeholder, error, value, onChange, isShown, toggleShown }) => (
  <div className="flex flex-col">
    <div className="relative">
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
        <Lock className="w-4 h-4" />
      </div>
      <input
        type={isShown ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full pl-10 pr-10 py-2 border ${
          error ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"
        } rounded-lg focus:ring-2 focus:border-transparent transition-all text-sm shadow-sm placeholder:text-gray-400 focus:outline-none`}
      />
      <button type="button" onClick={toggleShown} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1" title={isShown ? "Sembunyikan Password" : "Tampilkan Password"}>
        {isShown ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
    {error && <div className="text-red-500 text-xs mt-1 ml-1 font-medium">{error[0]}</div>}
  </div>
));

export default function Register({ onRegister, onSwitch }) {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isAgreed, setIsAgreed] = useState(false);
  const [agreementError, setAgreementError] = useState(null);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: null }));
    }

    if (e.target.name === "password" && errors.password_confirmation) {
      setErrors((prev) => ({ ...prev, password_confirmation: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setAgreementError(null);

    if (formData.password !== formData.password_confirmation) {
      setErrors({ password_confirmation: ["Password tidak cocok"] });
      return;
    }

    if (!isAgreed) {
      setAgreementError("Anda wajib menyetujui kebijakan dan syarat layanan.");
      return;
    }

    setLoading(true);
    try {
      const response = await AuthService.register({
        username: formData.username,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
      });

      onRegister?.(response.data.user || response.user);
    } catch (error) {
      if (error.response && error.response.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        setErrors({ general: ["Terjadi kesalahan pada server. Silakan coba lagi nanti."] });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-6"> Daftar Akun Baru</h2>
      <p className="text-center text-sm text-gray-500 mb-6">Bergabunglah untuk melakukan pesanan pertamamu!</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-y-4">
        {errors.general && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm text-center">{errors.general[0]}</div>}

        <InputField name="username" placeholder="Username" icon={User} error={errors.username} value={formData.username} onChange={handleChange} />

        <InputField name="email" type="email" placeholder="Email Address" icon={Mail} error={errors.email} value={formData.email} onChange={handleChange} />

        <InputField name="phone" type="tel" placeholder="Nomor WhatsApp (08xxx)" icon={Phone} error={errors.phone} value={formData.phone} onChange={handleChange} />

        <PasswordField name="password" placeholder="Password" error={errors.password} value={formData.password} onChange={handleChange} isShown={showPassword} toggleShown={() => setShowPassword((prev) => !prev)} />

        <PasswordField
          name="password_confirmation"
          placeholder="Konfirmasi Password"
          error={errors.password_confirmation}
          value={formData.password_confirmation}
          onChange={handleChange}
          isShown={showConfirmPassword}
          toggleShown={() => setShowConfirmPassword((prev) => !prev)}
        />

        <div className="flex flex-col pt-1">
          <div className="flex items-start">
            <input type="checkbox" id="agreement" checked={isAgreed} onChange={(e) => setIsAgreed(e.target.checked)} className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer focus:outline-none" />
            <label htmlFor="agreement" className="ml-3 text-sm text-gray-700 select-none leading-tight">
              Saya menyetujui{" "}
              <a href="#" className="text-blue-600 hover:text-blue-700 font-medium hover:underline">
                kebijakan privasi
              </a>{" "}
              dan{" "}
              <a href="#" className="text-blue-600 hover:text-blue-700 font-medium hover:underline">
                syarat layanan
              </a>
              .
            </label>
          </div>
          {agreementError && <div className="text-red-500 text-xs mt-1 ml-5 font-medium">{agreementError}</div>}
        </div>

        <button
          type="submit"
          disabled={loading || !isAgreed}
          className={`w-full py-2.5 mt-2 rounded-lg text-white font-bold text-base shadow-md transition-all duration-200 ease-in-out focus:outline-none 
            ${loading || !isAgreed ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-blue-300/50 hover:shadow-lg"}`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Memproses...
            </span>
          ) : (
            "Daftar Sekarang"
          )}
        </button>
      </form>

      <div className="text-sm mt-5 text-center text-gray-600">
        Sudah punya akun?{" "}
        <button type="button" onClick={() => onSwitch?.("login")} className="text-blue-600 font-semibold hover:text-blue-700 hover:underline transition-colors focus:outline-none">
          Masuk di sini
        </button>
      </div>
    </div>
  );
}
