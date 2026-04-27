import React, { useState } from "react";
import Register from "../../pages/Register";

const features = [
  { title: "Pesan Online", description: "Pilih layanan dan jadwalkan pickup melalui aplikasi", icon: "fa-laptop" },
  { title: "Penjemputan", description: "Tim kami datang sesuai jadwal Anda", icon: "fa-truck" },
  { title: "Tracking Pesanan", description: "Pantau status laundry secara real-time", icon: "fa-shipping-fast" },
];

function Hero() {
  const [modal, setModal] = useState(null);

  const closeModal = () => setModal(null);

  return (
    <section id="hero" className="gradient-bg text-white py-20 scroll-mt-20 relative overflow-hidden">
      {/* Background Bubbles (Dibiarkan Sesuai Permintaan) */}
      <div className="absolute top-10 left-10 w-40 h-40 bg-blue-300 rounded-full opacity-30 animate-bounce-slow"></div>
      <div className="absolute top-32 right-20 w-32 h-32 bg-yellow-300 rounded-full opacity-20 animate-bounce-slow"></div>
      <div className="absolute bottom-10 left-1/3 w-24 h-24 bg-pink-300 rounded-full opacity-25 animate-bounce-slow"></div>

      {/* KONTENER UTAMA DITERAPKAN STANDAR BARU */}
      <div className="max-w-6xl mx-auto px-8 lg:px-12 relative z-10">
        <div className="text-center mb-12">
          {/* Icon baju bergerak */}
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute w-24 h-24 rounded-full bg-white bg-opacity-20 flex items-center justify-center animate-spin-slow">
              <i className="fas fa-tshirt text-4xl text-yellow-300"></i>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4">MilanoLaundry</h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-8">Rasakan standar laundry premium. Kami memadukan kualitas terbaik dengan pelayanan profesional, serta menyediakan layanan antar-jemput langsung dari depan pintu Anda</p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => setModal("register")} className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-8 py-4 rounded-lg font-semibold text-lg transition-colors">
              <i className="fas fa-user-plus mr-2"></i> Daftar Sekarang
            </button>
          </div>
        </div>

        {/* Fitur utama 3 list */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <div key={i} className="bg-white bg-opacity-20 backdrop-blur-sm p-6 rounded-2xl shadow-lg transform transition-transform duration-500 hover:scale-105 animate-floating">
              <div className="bg-white bg-opacity-30 w-16 h-16 rounded-full flex items-center justify-center mb-4 mx-auto">
                <i className={`fas ${f.icon} text-2xl text-yellow-300 animate-bounce`}></i>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2 text-center">{f.title}</h3>
              <p className="text-blue-100 text-sm text-center">{f.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-96 relative">
            <button onClick={closeModal} className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-xl font-bold">
              &times;
            </button>
            {modal === "login" && <Login />}
            {modal === "register" && <Register />}
          </div>
        </div>
      )}

      {/* Tailwind Animations (Dibiarkan Sesuai Permintaan) */}
      <style>{`
        @keyframes floating {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-floating { animation: floating 3s ease-in-out infinite; }

        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        .animate-bounce-slow { animation: bounce-slow 6s ease-in-out infinite; }

        @keyframes spin-slow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
      `}</style>
    </section>
  );
}

export default Hero;
