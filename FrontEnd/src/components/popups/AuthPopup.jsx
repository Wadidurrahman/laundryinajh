function AuthPopup({ mode, onClose, onLogin, onRegister, onSwitchMode }) {
  try {
    const [formData, setFormData] = React.useState({
      name: "",
      email: "",
      password: "",
      phone: "",
    });
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState("");
    const [showForgotPassword, setShowForgotPassword] = React.useState(false);

    const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);
      setError("");

      try {
        if (mode === "login") {
          const result = await AuthService.login(formData.email, formData.password);
          if (result.success) {
            onLogin(result.user);
          } else {
            setError(result.message);
          }
        } else {
          const result = await AuthService.register(formData);
          if (result.success) {
            onRegister(result.user);
          } else {
            setError(result.message);
          }
        }
      } catch (err) {
        setError("Terjadi kesalahan sistem");
      } finally {
        setLoading(false);
      }
    };

    if (showForgotPassword) {
      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Lupa Password</h2>
            <p className="text-gray-600 mb-4">Masukkan email untuk reset password</p>
            <input type="email" placeholder="Email" className="w-full px-3 py-2 border rounded-md mb-4" />
            <div className="flex space-x-3">
              <button onClick={() => setShowForgotPassword(false)} className="flex-1 px-4 py-2 border rounded-md">
                Kembali
              </button>
              <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md">Kirim</button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full p-6 relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
            <i className="fas fa-times"></i>
          </button>

          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">{mode === "login" ? "Masuk" : "Daftar"}</h2>

          {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <input
                  type="text"
                  placeholder="Nama Lengkap"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="tel"
                  placeholder="Nomor Telepon"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  required
                />
              </>
            )}

            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />

            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md font-semibold disabled:opacity-50">
              {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"}
            </button>
          </form>

          <div className="mt-4 text-center space-y-2">
            {mode === "login" && (
              <button onClick={() => setShowForgotPassword(true)} className="text-blue-600 hover:text-blue-500 text-sm">
                Lupa password?
              </button>
            )}
            <div>
              <button onClick={() => onSwitchMode(mode === "login" ? "register" : "login")} className="text-blue-600 hover:text-blue-500">
                {mode === "login" ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("AuthPopup error:", error);
  }
}
