import React from "react";

const SERVICES_DATA = [
  {
    name: "Satu Hari Selesai",
    price: 6000,
    icon: "fas fa-bolt",
    desc: "Layanan prioritas 24 jam untuk kebutuhan mendesak Anda.",
    highlight: false,
  },
  {
    name: "Reguler (2 Hari)",
    price: 4500,
    icon: "fas fa-clock",
    desc: "Pilihan paling hemat dengan kualitas kebersihan standar premium.",
    highlight: true,
  },
  {
    name: "Dry Clean",
    price: 3500,
    icon: "fas fa-user-tie",
    desc: "Perawatan khusus untuk jas, gaun, dan bahan sensitif lainnya.",
    highlight: false,
  },
  {
    name: "Cuci Komplit",
    price: 3500,
    icon: "fas fa-tshirt",
    desc: "Layanan cuci, kering, dan setrika rapi siap pakai.",
    highlight: false,
  },
];

export default function Services() {
  return (
    <section>
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-12">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2 mb-4">Layanan Berkualitas</h2>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">Transparan tanpa biaya tersembunyi. Pilih paket yang sesuai dengan kebutuhan pakaian Anda.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {SERVICES_DATA.map((service, index) => (
            <div
              key={index}
              className={`relative bg-white rounded-2xl p-8 shadow-sm hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 flex flex-col items-center text-center border-t-4 ${
                service.highlight ? "border-blue-600 ring-2 ring-blue-100" : "border-gray-200 hover:border-blue-400"
              }`}
            >
              {service.highlight && <div className="absolute -top-4 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">POPULER</div>}

              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-300 ${
                  service.highlight ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"
                }`}
              >
                <i className={`${service.icon} text-2xl`}></i>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{service.name}</h3>

              <p className="text-sm text-gray-500 mb-6 leading-relaxed">{service.desc}</p>

              <div className="mt-auto pt-4 border-t border-dashed border-gray-100 w-full">
                <p className="text-xs text-gray-400 uppercase font-bold tracking-wide mb-1">Mulai dari</p>
                <div className="flex justify-center items-baseline text-gray-900">
                  <span className="text-sm font-semibold mr-1">Rp</span>
                  <span className={`text-3xl font-extrabold ${service.highlight ? "text-blue-600" : "text-gray-900"}`}>{service.price.toLocaleString()}</span>
                  <span className="text-gray-400 text-sm font-medium ml-1">/kg</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
