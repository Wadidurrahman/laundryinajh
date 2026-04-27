import React, { useState } from "react";

export default function OrderTrackingModal({ isOpen, onClose, order }) {
  // 1. State untuk fitur Popup Gambar
  const [previewImage, setPreviewImage] = useState(null);

  const getImageUrl = (path) => {
    if (!path) return null;
    return path.startsWith("http") ? path : `/storage/${path}`;
  };

  const timelineSteps = [
    {
      step: "pending",
      label: "Pesanan Dibuat & Menunggu Konfirmasi Driver",
      description: "Sistem sedang meneruskan pesanan ke driver toko.",
      icon: "fas fa-clipboard-check",
    },
    {
      step: "confirmed",
      label: "Driver Menuju Lokasi",
      description: "Driver sedang dalam perjalanan ke lokasi Anda untuk mengambil pakaian.",
      icon: "fas fa-motorcycle",
      showDriver: true,
    },
    {
      step: "picked_up",
      label: "Pesanan Selesai Dijemput",
      description: "Pakaian telah diambil dan sedang menuju outlet laundry.",
      icon: "fas fa-truck-loading",
      showPickupProof: true, 
    },
    {
      step: "awaiting_payment",
      label: "Proses Timbang & Tagihan Terbit",
      description: "Rincian biaya telah tersedia. Harap selesaikan pembayaran untuk tahapan selanjutnya",
      icon: "fas fa-file-invoice-dollar",
    },
    {
      step: "awaiting_verification",
      label: "Pembayaran Sedang Diverifikasi",
      description: "Admin sedang memvalidasi bukti pembayaran Anda",
      icon: "fas fa-search-dollar",
    },
    {
      step: "processing",
      label: "Pesanan Sedang Dikerjakan",
      description: "Tim kami sedang mengerjakan cucian Anda sesuai layanan yang dipilih.",
      icon: "fas fa-tshirt",
    },
    {
      step: "ready_delivery",
      label: "Driver Melakukan Pengantaran",
      description: "Pakaian bersih sedang diantar Driver ke alamat Anda.",
      icon: "fas fa-box-open",
      showDriver: true,
    },
    {
      step: "delivered",
      label: "Pesanan Selesai & Diterima",
      description: "Pakaian telah diterima di lokasi tujuan. Terima kasih.",
      icon: "fas fa-check-circle",
      showProof: true,
    },
  ];

  const getCurrentStepIndex = () => {
    if (!order) return -1;
    const status = order.status === "completed" ? "delivered" : order.status;
    return timelineSteps.findIndex((item) => item.step === status);
  };

  const currentStepIndex = getCurrentStepIndex();

  if (!isOpen) return null;

  return (
    <>
      {/* --- MODAL UTAMA (Layout Pilihan Anda) --- */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
        <div className="bg-white rounded-lg max-w-md w-full shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
          
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
            <div>
              <h2 className="text-lg font-bold text-gray-800">Lacak Pesanan</h2>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono bg-blue-100 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
                  #{order?.id ? String(order.id).padStart(5, "0") : ""}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center bg-white hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-md transition-all shadow-sm border border-gray-200"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>

          {/* Timeline Body */}
          <div className="p-6 overflow-y-auto custom-scrollbar bg-white">
            <ul className="relative space-y-0">
              {timelineSteps.map((item, index) => {
                const isCompleted = currentStepIndex >= index;
                const isCurrent = currentStepIndex === index;
                const isLast = index === timelineSteps.length - 1;

                const showPulse = isCurrent && item.step !== "delivered" && item.step !== "completed";

                return (
                  <li key={item.step} className="relative pb-8 last:pb-0">
                    {!isLast && (
                      <span
                        className={`absolute top-5 left-5 -ml-px h-full w-0.5 ${
                          isCompleted ? "bg-blue-600" : "bg-gray-200"
                        }`}
                        aria-hidden="true"
                      ></span>
                    )}

                    <div className="relative flex items-start space-x-4 group">
                      <div className="relative z-10">
                        <span
                          className={`h-10 w-10 rounded-full flex items-center justify-center ring-4 ring-white shadow-sm transition-all duration-300 ${
                            isCompleted
                              ? "bg-blue-600 text-white scale-100"
                              : "bg-gray-100 text-gray-300 scale-95"
                          }`}
                        >
                          <i className={`${item.icon} text-sm`}></i>
                        </span>
                      </div>

                      <div className="min-w-0 flex-1 pt-1">
                        <div className="flex justify-between items-center">
                          <p
                            className={`text-sm font-bold transition-colors ${
                              isCompleted ? "text-gray-900" : "text-gray-400"
                            }`}
                          >
                            {item.label}
                          </p>
                          {isCompleted && currentStepIndex > index && (
                            <i className="fas fa-check-circle text-green-500 text-sm"></i>
                          )}
                        </div>

                        <p className={`text-xs mt-1 ${isCurrent ? "text-gray-600" : "text-gray-400"}`}>
                          {item.description}
                        </p>

                        {showPulse && (
                          <span className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded bg-blue-50 text-blue-600 text-[10px] font-bold border border-blue-100 animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                            Sedang Berlangsung...
                          </span>
                        )}

                        {item.showDriver && isCompleted && order?.driver && (
                          <div className="mt-2 flex items-center gap-2 text-xs bg-gray-50 p-2 rounded border border-gray-200 w-fit">
                            <i className="fas fa-id-card text-blue-500"></i>
                            <span className="text-gray-500 font-medium">Driver:</span> 
                            <span className="font-bold text-gray-800">{order.driver.name}</span>
                          </div>
                        )}

                        {/* --- TOMBOL "LIHAT BUKTI" (Versi Popup) --- */}
                        
                        {/* 1. Bukti Jemput */}
                        {item.showPickupProof && isCompleted && order?.pickup_proof && (
                          <div className="mt-2">
                             <button 
                              onClick={() => setPreviewImage(getImageUrl(order.pickup_proof))}
                              className="text-[11px] font-bold text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1.5 transition-colors cursor-pointer"
                             >
                                <i className="fas fa-image"></i> Lihat Bukti Penjemputan
                             </button>
                          </div>
                        )}

                        {/* 2. Bukti Antar */}
                        {item.showProof && isCompleted && order?.delivery_proof && (
                          <div className="mt-2">
                             <button 
                              onClick={() => setPreviewImage(getImageUrl(order.delivery_proof))}
                              className="text-[11px] font-bold text-emerald-600 hover:text-emerald-800 hover:underline flex items-center gap-1.5 transition-colors cursor-pointer"
                             >
                                <i className="fas fa-image"></i> Lihat Bukti Penerima
                             </button>
                          </div>
                        )}

                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* --- POPUP GAMBAR (Lightbox) --- */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setPreviewImage(null)}
        >
          {/* Tombol Close */}
          <button 
            onClick={() => setPreviewImage(null)}
            className="absolute top-5 right-5 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors"
          >
            <i className="fas fa-times text-xl"></i>
          </button>

          {/* Gambar */}
          <img 
            src={previewImage} 
            alt="Bukti Foto Fullscreen" 
            className="max-w-full max-h-[85vh] rounded-md shadow-2xl object-contain border-2 border-white/20"
            onClick={(e) => e.stopPropagation()}
          />
          
          <p className="absolute bottom-10 text-white/50 text-xs font-bold tracking-wider uppercase">
            Klik layar untuk menutup
          </p>
        </div>
      )}
    </>
  );
}