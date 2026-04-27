import React from "react";
import img from "../../assets/aboutus.png";

export default function AboutUs() {
  const COLORS = {
    PRIMARY: "text-blue-600",
    ACCENT: "text-teal-500",
  };

  return (
    <div className="max-w-6xl mx-auto px-8 lg:px-12 py-20 md:py-32">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        <div className="order-2 lg:order-1 lg:pr-12 pt-4">
          <p className={`text-sm font-semibold uppercase tracking-wider ${COLORS.ACCENT} mb-2 animate-fadeIn`}>Tentang Kami: Kepercayaan, Kualitas, Kecepatan</p>

          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 animate-slideInLeft">Layanan Laundry Premium yang Mendefinisikan Ulang Kebersihan</h2>

          <p className="text-lg text-gray-600 mb-8 leading-relaxed border-l-4 border-blue-400 pl-4 italic">
            "Milano Laundry didirikan atas dasar komitmen terhadap kebersihan superior dan layanan yang ramah. Kami memastikan setiap pakaian ditangani dengan standar profesional tertinggi."
          </p>
        </div>

        <div className="order-1 lg:order-2 relative group">
          <div className="h-[450px] w-full rounded-2xl shadow-2xl relative overflow-hidden animate-slideInRight border-8 border-white">
            <img src={img} alt="Fasilitas Laundry Modern" className="object-cover w-full h-full transition duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 to-transparent"></div>
          </div>

          <div className="absolute -bottom-10 right-0 bg-white p-6 rounded-xl shadow-2xl border-b-4 border-teal-500 transform transition duration-300 hover:scale-105">
            <p className={`text-5xl font-extrabold ${COLORS.PRIMARY} mb-1`}>8+</p>
            <p className="text-sm text-gray-700 font-medium">Tahun Layanan</p>
          </div>

          <div className="absolute -bottom-16 left-0 bg-white p-4 rounded-xl shadow-xl border-l-4 border-blue-400">
            <p className={`text-2xl font-bold ${COLORS.ACCENT}`}>15.000+</p>
            <p className="text-xs text-gray-500">Pesanan Selesai</p>
          </div>
        </div>
      </div>
    </div>
  );
}
