import React, { useState } from "react";
import AuthService from "../utils/authService";
import { Eye, EyeOff, User, Lock, LogIn } from "lucide-react";

export default function Login({ onLogin, onSwitch }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await AuthService.login(username, password);

      let token = null;
      let user = null;

      if (response.token || response.access_token) {
        token = response.token || response.access_token;
        user = response.user;
      } else if (response.data && (response.data.token || response.data.access_token)) {
        token = response.data.token || response.data.access_token;
        user = response.data.user;
      }

      if (token && user) {
        if (user.role) {
          onLogin?.(user, token);
        } else {
          setError("Data pengguna tidak valid (role tidak ditemukan).");
        }
      } else {
        setError("Format respons dari server tidak dikenali.");
      }
    } catch (err) {
      const serverError = err.response?.data?.message || err.message || "Username atau password salah!";
      setError(serverError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold mb-2 text-center text-gray-800">
        <span className="mr-2"></span>Masuk
      </h2>
      <p className="text-center text-sm text-gray-500 mb-6">Akses akun Anda untuk melanjutkan.</p>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm text-center mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-y-4">
        <div className="flex flex-col">
          <label className="block text-gray-700 text-sm font-medium mb-1">Username </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
              <User className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="Masukkan Username Anda"
              className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm shadow-sm"
            />
          </div>
        </div>

        <div className="flex flex-col">
          <label className="block text-gray-700 text-sm font-medium mb-1">Password</label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Masukkan Password Anda"
              className="w-full border border-gray-300 rounded-lg pl-10 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm shadow-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              title={showPassword ? "Sembunyikan Password" : "Tampilkan Password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="text-right -mt-1">
          <span role="button" tabIndex={0} onClick={() => onSwitch("forgetpassword")} className="text-sm text-blue-600 font-medium hover:text-blue-700 hover:underline cursor-pointer transition-colors">
            Lupa password?
          </span>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-2.5 rounded-lg text-white font-bold text-base shadow-md transition-all duration-200 ease-in-out mt-1
            ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-blue-300/50 hover:shadow-lg"}`}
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
            <span className="flex items-center justify-center">
              <LogIn className="w-4 h-4 mr-2" />
              Login
            </span>
          )}
        </button>
      </form>

      <p className="text-sm text-gray-600 text-center mt-5">
        Belum punya akun?{" "}
        <span role="button" tabIndex={0} onClick={() => onSwitch("register")} className="text-blue-600 font-semibold hover:text-blue-700 hover:underline cursor-pointer transition-colors">
          Daftar Sekarang
        </span>
      </p>
    </div>
  );
}
