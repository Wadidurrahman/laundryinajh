import React, { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";

const STEPS_DATA = [
  {
    step: "01",
    title: "Pesan Online",
    description: "Pilih layanan dan jadwalkan penjemputan dengan mudah melalui aplikasi atau website.",
    icon: "fas fa-mobile-alt",
  },
  {
    step: "02",
    title: "Kami Jemput",
    description: "Kurir kami akan datang ke lokasi Anda tepat waktu untuk mengambil cucian kotor.",
    icon: "fas fa-truck",
  },
  {
    step: "03",
    title: "Proses Cuci",
    description: "Pakaian diproses menggunakan deterjen premium dan mesin modern yang higienis.",
    icon: "fas fa-cog", // Atau fa-spin untuk animasi putar
  },
  {
    step: "04",
    title: "Siap Diantar",
    description: "Pakaian bersih, rapi, dan wangi diantar kembali ke depan pintu rumah Anda.",
    icon: "fas fa-home",
  },
];

function HowItWorks() {
  useEffect(() => {
    AOS.init({
      duration: 800,
      once: true,
      easing: "ease-out-cubic",
      offset: 100,
    });
  }, []);

  return (
    <section id="howitworks">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-12">
        <div className="text-center mb-16" data-aos="fade-up">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2 mb-4">Bagaimana Cara Kerjanya?</h2>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">Nikmati kemudahan laundry tanpa repot hanya dalam 4 langkah sederhana.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          <div className="hidden lg:block absolute top-12 left-0 w-full h-0.5 bg-gray-200 -z-10 translate-y-8 opacity-50"></div>

          {STEPS_DATA.map((item, index) => (
            <div key={index} data-aos="fade-up" data-aos-delay={index * 150} className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300 transform hover:-translate-y-2 relative group">
              {/* Step Number Badge */}
              <div className="absolute top-4 right-4 bg-gray-50 text-gray-300 font-bold text-3xl opacity-50 group-hover:text-blue-100 transition-colors select-none">{item.step}</div>

              {/* Icon Circle */}
              <div className="relative mb-6 inline-block">
                <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-200 group-hover:scale-110 transition-transform duration-300">
                  <i className={`${item.icon} text-2xl`}></i>
                </div>
                {/* Small decorating dot */}
                <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full border-2 border-white flex items-center justify-center">
                  <i className="fas fa-check text-[10px] text-white"></i>
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">{item.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
