import React, { useState } from "react";

const API_BASE_URL = "http://127.0.0.1:8000";

export default function PaymentVerificationModal({ isOpen, onClose, order, onVerify }) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [imgError, setImgError] = useState(false);

  if (!isOpen || !order) return null;

  const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    const cleanPath = path.replace("public/", "").replace("/storage/", "").replace("storage/", "");
    return `${API_BASE_URL}/storage/${cleanPath}`;
  };

  const displayUrl = getImageUrl(order.payment_proof);

  const handleVerify = async () => {
    if (!window.confirm("Apakah Anda yakin bukti pembayaran ini valid dan ingin mengkonfirmasi pesanan?")) return;
    setIsVerifying(true);
    await onVerify(order.id);
    setIsVerifying(false);
  };

  return (
    <div className="fixed inset-0 bg-gray-900/60 flex items-center justify-center z-[70] p-4 backdrop-blur-sm">
      <div className="bg-white rounded-lg w-full max-w-md shadow-2xl flex flex-col overflow-hidden max-h-[95vh] border border-gray-300">
        <div className="px-5 py-3 bg-gray-100 border-b border-gray-200 flex justify-between items-center flex-shrink-0">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <i className="fas fa-money-check-alt text-blue-600"></i> Verifikasi Pembayaran
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <i className="fas fa-times text-lg"></i>
          </button>
        </div>

        <div className="p-5 overflow-y-auto custom-scrollbar">
          <div className="space-y-5">
            <div className="bg-blue-50 px-4 py-3 rounded-md border border-blue-200 shadow-sm">
              <div className="flex justify-between items-center pb-2 border-b border-blue-200/50">
                <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Order ID</p>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Tagihan Total</p>
              </div>
              <div className="flex justify-between items-center pt-1">
                <p className="text-lg font-extrabold text-blue-900">#{order.invoice_id || order.id}</p>
                <p className="text-lg font-extrabold text-blue-900">Rp {(order.total_amount || 0).toLocaleString("id-ID")}</p>
              </div>
            </div>

            <div className="relative border border-gray-300 rounded-md overflow-hidden shadow-inner">
              <p className="px-3 py-2 bg-gray-100 text-xs font-semibold text-gray-700 border-b border-gray-200 uppercase">Bukti Transfer Pelanggan</p>

              <div className="bg-gray-200 h-64 flex flex-col items-center justify-center relative">
                {displayUrl && !imgError ? (
                  <>
                    <img src={displayUrl} alt="Bukti Pembayaran" className="w-full h-full object-contain transition-transform duration-300" onError={() => setImgError(true)} />

                    <a href={displayUrl} target="_blank" rel="noopener noreferrer" className="absolute bottom-0 right-0 m-2 p-2 bg-gray-800 text-white rounded-md text-xs font-bold opacity-80 hover:opacity-100 transition-opacity">
                      <i className="fas fa-search-plus mr-1"></i> Zoom
                    </a>
                  </>
                ) : (
                  <div className="text-center p-4 text-gray-500">
                    <i className={`fas ${imgError ? "fa-image-slash" : "fa-receipt"} text-4xl mb-2 opacity-50`}></i>
                    <p className="text-sm font-medium">{imgError ? "Gagal memuat gambar (Cek URL API)." : "Bukti transfer tidak tersedia."}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 items-start p-3 bg-yellow-50 text-yellow-800 rounded-md text-sm border border-yellow-200">
              <i className="fas fa-exclamation-triangle mt-0.5 text-yellow-600"></i>
              <p className="leading-relaxed font-semibold">Wajib: Verifikasi keabsahan nominal dan sumber transfer sebelum menekan tombol konfirmasi di bawah.</p>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 bg-gray-100 border-t border-gray-200 flex gap-3 flex-shrink-0">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-bold text-gray-600 bg-white border border-gray-300 hover:bg-gray-200 rounded-md transition-colors">
            Batal
          </button>
          <button
            onClick={handleVerify}
            disabled={isVerifying || !order.payment_proof}
            className="flex-[1.5] py-2.5 text-sm font-bold text-white bg-green-600 hover:bg-green-700 rounded-md shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isVerifying ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : (
              <>
                <i className="fas fa-check-double"></i> Konfirmasi Lunas
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
