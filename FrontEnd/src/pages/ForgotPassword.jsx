// src/pages/ForgotPassword.jsx

import React, { useState, useEffect } from "react";
import AuthService from "../utils/authService";
import { User, Lock, Eye, EyeOff, RefreshCcw } from "lucide-react";

export default function ForgotPasswordModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [popup, setPopup] = useState({ show: false, type: "", message: "" });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setUsername("");
      setNewPassword("");
      setConfirmPassword("");
      setError("");
      setPopup({ show: false, type: "", message: "" });
      setLoading(false);
      setShowPassword(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUsernameSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!username.trim()) return setError("Username wajib diisi");

    setLoading(true);
    try {
      const res = await AuthService.checkUsername(username);
      if (res && res.success) {
        setStep(2);
        setPopup({ show: true, type: "success", message: res.message || "Username valid. Lanjut ke langkah 2." });
      } else {
        setError(res?.message || "Username tidak ditemukan atau data tidak valid.");
      }
    } catch {
      setError("Terjadi kesalahan server saat memvalidasi username.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!newPassword || !confirmPassword) return setError("Semua field wajib diisi");
    if (newPassword.length < 6) return setError("Password minimal 6 karakter");
    if (newPassword !== confirmPassword) return setError("Password dan konfirmasi tidak sama");

    setLoading(true);
    try {
      const res = await AuthService.resetPassword(username, newPassword);
      if (res && res.success) {
        setPopup({ show: true, type: "success", message: "Password berhasil diperbarui! Anda dapat masuk sekarang." });
        setTimeout(() => onClose(), 2500);
      } else {
        setError(res?.message || "Gagal memperbarui password.");
      }
    } catch {
      setError("Terjadi kesalahan server saat memperbarui password.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (popup.show && popup.type !== "success") {
      const timer = setTimeout(() => setPopup({ ...popup, show: false }), 2500);
      return () => clearTimeout(timer);
    }
  }, [popup]);

  const InputField = ({ type, value, onChange, placeholder, icon: Icon, isPassword, name }) => (
    <div className="relative mb-4">
      <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
        <Icon className="w-4 h-4" />
      </div>
      <input
        type={isPassword && showPassword ? "text" : type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        name={name}
        required
        className="w-full pl-11 pr-11 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm shadow-sm"
      />
      {isPassword && (
        <button type="button" onClick={() => setShowPassword((prev) => !prev)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1" title={showPassword ? "Sembunyikan" : "Tampilkan"}>
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      {popup.show && (
        <div
          className={`fixed bottom-10 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-xl shadow-xl text-white font-medium transition-opacity duration-500 z-[60] text-sm
          ${popup.type === "success" ? "bg-green-600" : "bg-red-600"}`}
        >
          {popup.message}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-8 relative transform transition-all duration-300 scale-100 opacity-100">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 transition-colors p-1 rounded-full hover:bg-gray-100">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>

        <h2 className="text-2xl font-bold text-center mb-2 text-indigo-700 flex items-center justify-center">
          <RefreshCcw className="w-6 h-6 mr-2" />
          Lupa Password
        </h2>
        <p className="text-center text-gray-500 mb-6 text-sm">
          Langkah {step} dari 2: {step === 1 ? "Verifikasi Username" : "Atur Ulang Password"}
        </p>

        {step === 1 && (
          <form onSubmit={handleUsernameSubmit}>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm font-medium">{error}</div>}

            <InputField type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Masukkan Username Anda" icon={User} name="username" />

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 mt-2 text-white rounded-lg transition font-bold shadow-md text-base
              ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-indigo-300/50"}`}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Memvalidasi...
                </span>
              ) : (
                "Lanjut"
              )}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handlePasswordSubmit}>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm font-medium">{error}</div>}

            <InputField type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Password baru (Min. 6 Karakter)" icon={Lock} isPassword={true} name="newPassword" />
            <InputField type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Konfirmasi password baru" icon={Lock} isPassword={true} name="confirmPassword" />

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 mt-2 text-white rounded-lg transition font-bold shadow-md text-base
              ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 active:bg-green-800 shadow-green-300/50"}`}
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
                "PERBARUI PASSWORD"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
