import React, { useState } from "react";

const FAQ_DATA = [
  {
    question: "Bagaimana cara melakukan pemesanan?",
    answer: "Sangat mudah! Anda bisa memesan langsung melalui website ini. Cukup pilih layanan yang diinginkan, pilih slot jadwal penjemputan yang tersedia, dan kurir kami akan segera datang.",
  },
  {
    question: "Berapa lama proses pengerjaan laundry?",
    answer: "Untuk layanan Reguler, estimasi pengerjaan adalah 2-3 hari. Jika Anda butuh cepat, kami menyediakan layanan One Day Service (24 Jam).",
  },
  {
    question: "Apakah ada biaya antar-jemput (delivery)?",
    answer: "Kami memberikan GRATIS antar-jemput lingkup jangkauan 5 km dari toko kami dan dikenakan biaya bila melebihi batas jangkauan.",
  },
  {
    question: "Apa yang terjadi jika pakaian saya rusak atau hilang?",
    answer: "Keamanan pakaian Anda adalah prioritas kami. Kami memiliki prosedur pengecekan ganda. Jika terbukti ada kesalahan dari pihak kami, kami memberikan garansi ganti rugi sesuai syarat dan ketentuan yang berlaku.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-16 bg-white scroll-mt-20">
      <div className="max-w-2xl mx-auto px-6">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mt-2 mb-3">Sering Ditanyakan</h2>
          <p className="text-base text-gray-500">Jawaban untuk pertanyaan umum seputar layanan operasional kami.</p>
        </div>

        <div className="space-y-3">
          {FAQ_DATA.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className={`rounded-lg border transition-all duration-300 ${isOpen ? "bg-gray-50 border-gray-600 shadow-sm" : "bg-white border-gray-200 hover:border-gray-400"}`}>
                <button onClick={() => toggleFAQ(index)} className="w-full px-5 py-4 text-left flex justify-between items-center focus:outline-none">
                  <span className={`font-bold text-base transition-colors ${isOpen ? "text-gray-900" : "text-gray-700"}`}>{faq.question}</span>
                  <div className={`flex items-center justify-center w-6 h-6 rounded border transition-all duration-300 ${isOpen ? "bg-gray-900 border-gray-900 text-white" : "bg-white border-gray-300 text-gray-500"}`}>
                    <i className={`fas ${isOpen ? "fa-minus" : "fa-plus"} text-[10px]`}></i>
                  </div>
                </button>

                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}>
                  <div className="px-5 pb-5 pt-0">
                    <p className="text-gray-600 leading-relaxed text-sm border-t border-gray-200 pt-3">{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
