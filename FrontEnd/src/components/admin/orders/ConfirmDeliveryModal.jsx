import React from "react";
import { X, Truck, CheckCircle } from "lucide-react"; 

export default function ConfirmDeliveryModal({ isOpen, onClose, onSubmit, order }) {
  if (!isOpen) return null;

  // Cek apakah pesanan Walk-in (Manual)
  // Logic: is_walkin bernilai 1 atau true
  const isWalkIn = order?.is_walkin === 1 || order?.is_walkin === true;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all scale-100">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-white">
          <h3 className="font-bold text-gray-800 text-lg">
            {isWalkIn ? "Selesaikan Pesanan" : "Konfirmasi Pengiriman"}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-1 rounded-full transition">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-8 text-center">
          {/* Icon dinamis: Truk (Biru) atau Centang (Hijau) */}
          <div className={`mx-auto w-16 h-16 flex items-center justify-center rounded-full mb-4 shadow-sm ${isWalkIn ? "bg-green-50 text-green-600" : "bg-blue-50 text-blue-600"}`}>
            {isWalkIn ? <CheckCircle size={32} /> : <Truck size={32} />}
          </div>
          
          <h4 className="text-gray-800 font-semibold mb-2 text-base">
            Ubah status invoice <span className="font-mono font-bold">#{order?.invoice_id || order?.id}</span> ?
          </h4>
          
          <p className="text-sm text-gray-500 leading-relaxed px-2">
            {isWalkIn 
              ? "Pesanan akan ditandai sebagai SELESAI dan barang diserahkan ke pelanggan. Aksi ini tidak dapat dibatalkan."
              : "Pesanan akan ditandai sebagai SIAP DIANTAR dan driver utama akan menerima notifikasi penjemputan."
            }
          </p>

         
          <button 
            onClick={onSubmit}
            className={`mt-6 w-full py-3 px-4 rounded-lg font-bold text-white shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${isWalkIn ? "bg-green-600 hover:bg-green-700 shadow-green-200" : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"}`}
          >
             <span>{isWalkIn ? "Selesaikan Sekarang" : "Siap Antar"}</span>
             {isWalkIn ? <CheckCircle size={18} /> : <Truck size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}