import React from "react";

const FEATURES_DATA = [
  {
    icon: "fas fa-truck",
    title: "Jemput & Antar Cepat",
    description: "Tim kami menjemput dan mengantar cucian Anda tepat waktu, memastikan proses laundry tanpa repot.",
    color: "text-blue-600",
    bg: "bg-blue-100",
  },
  {
    icon: "fas fa-qrcode",
    title: "Pembayaran Digital",
    description: "Bayar secara cashless dan aman melalui QRIS atau berbagai metode digital lainnya.",
    color: "text-teal-500",
    bg: "bg-teal-100",
  },
  {
    icon: "fas fa-mobile-alt",
    title: "Tracking Real-Time",
    description: "Pantau status cucian Anda secara real-time dari penjemputan hingga selesai diantar.",
    color: "text-yellow-600",
    bg: "bg-yellow-100",
  },
];

function Features() {
  return (
    <section>
      <div className="max-w-6xl mx-auto px-8 lg:px-12">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">Keunggulan Milano Laundry</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">Kami mempermudah pengalaman laundry Anda dengan layanan yang cepat, transparan, dan terpercaya.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {FEATURES_DATA.map((feature, index) => (
            <div key={index} className="p-8 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className={`${feature.bg} ${feature.color} w-16 h-16 rounded-xl flex items-center justify-center mb-6`}>
                <i className={`${feature.icon} text-3xl`}></i>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;
