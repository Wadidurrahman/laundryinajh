import React, { useState } from "react";
import { X, AlertTriangle, Download, Send } from "lucide-react";

export default function PaymentProofModal({ isOpen, onClose, imageUrl, order, status, onVerify, onReject }) {
  const [imgError, setImgError] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const orderId = order?.invoice_id || "N/A";

  if (!isOpen) return null;

  const showActions = status === "awaiting_verification";

  const handleFinalReject = async () => {
    if (!rejectReason.trim()) {
      alert("Alasan penolakan wajib diisi.");
      return;
    }

    await onReject({ reason: rejectReason.trim() });
  };

  const handleDownload = () => {
    if (!imageUrl) return;
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = `Bukti_Bayar_${orderId}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[70] p-0 backdrop-blur-sm">
      <div className="bg-white rounded-md w-full max-w-lg shadow-2xl flex flex-col overflow-hidden max-h-[95vh] border border-gray-200">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50 flex-shrink-0">
          <h3 className="font-bold text-base text-gray-800">
            {showActions ? "Verifikasi Pembayaran" : "Riwayat Pembayaran"} #{orderId}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-md">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto relative">
          <div className="p-2 flex justify-center items-center relative min-h-[300px] border-b border-gray-100">
            <div className="w-full max-w-sm bg-gray-200 flex items-center justify-center relative rounded-md overflow-hidden border border-gray-300">
              {imageUrl && !imgError ? (
                <img src={imageUrl} alt="Bukti Bayar" className="w-full h-auto object-contain max-h-[50vh]" onError={() => setImgError(true)} />
              ) : (
                <p className="text-gray-500 text-xs text-center p-4">Bukti tidak tersedia</p>
              )}
            </div>
          </div>

          <div className=" text-center p-2 bg-blue-50 border-b border-blue-200">
            <p className="text-xs font-bold text-blue-700 uppercase">Total Tagihan Order</p>
            <p className="text-lg font-extrabold text-blue-900 font-mono">Rp {(order?.total_amount || 0).toLocaleString("id-ID")}</p>
            {showActions && <p className="text-[10px] text-gray-500 mt-2">Pastikan nominal transfer sesuai dengan tagihan sebelum divalidasi.</p>}
          </div>

          {/* FORM PENOLAKAN DINAMIS (Hanya muncul jika showActions TRUE) */}
          {showActions && isRejecting && (
            <div className="px-4 py-3 bg-red-50 border-t border-red-200">
              <p className="text-xs font-bold text-red-700 mb-2 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> MASUKKAN ALASAN PENOLAKAN
              </p>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows="3"
                placeholder="Contoh: Nominal transfer kurang Rp 5.000 atau Bukti tidak valid."
                className="w-full p-2 text-sm border border-red-300 rounded-sm focus:ring-red-500 focus:border-red-500"
                required
              ></textarea>
              <div className="flex justify-end mt-2">
                <button onClick={handleFinalReject} disabled={!rejectReason.trim()} className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-1.5 rounded-sm flex items-center gap-1 disabled:opacity-50">
                  <Send className="w-3.5 h-3.5" /> KIRIM PESAN
                </button>
              </div>
            </div>
          )}
        </div>

        {showActions && (
          <div className="px-4 py-3 border-t border-gray-200 bg-white flex gap-2 flex-shrink-0">
            <button
              onClick={() => setIsRejecting(!isRejecting)}
              className={`flex-1 flex items-center justify-center py-2 rounded-md font-bold text-xs transition-colors 
                        ${isRejecting ? "bg-gray-300 text-gray-800" : "bg-white text-red-600 border border-red-300 hover:bg-red-50"}`}
            >
              {isRejecting ? "BATALKAN TOLAK" : "TOLAK"}
            </button>

            <button
              onClick={onVerify}
              disabled={isRejecting}
              className="flex-[2] flex items-center justify-center bg-blue-700 text-white py-2 rounded-md font-bold hover:bg-blue-800 shadow-md text-xs transition-all active:scale-[0.99] disabled:opacity-50"
            >
              VALIDASI
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
