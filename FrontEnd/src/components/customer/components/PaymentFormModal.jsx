import React, { useEffect, useState } from "react";
import api from "../../../utils/api";
import { X, Download, UploadCloud, CheckCircle, Clock, QrCode, CreditCard, Truck, Receipt, AlertCircle, AlertTriangle } from "lucide-react";

export default function PaymentFormModal({ isOpen, onClose, order, onSuccess }) {
  const [paymentProof, setPaymentProof] = useState(null);
  const [isSubmitting, setSubmitting] = useState(false);
  const [qrisUrl, setQrisUrl] = useState(null);
  const [isLoadingQr, setLoadingQr] = useState(true);
  const [error, setError] = useState(null);

  // LOGIKA UTAMA: Cek jika order berstatus 'rejected' DAN memiliki 'rejection_reason'
  const isRejected = order?.status === "rejected" && order?.rejection_reason;

  useEffect(() => {
    if (isOpen) {
      setQrisUrl(null);
      setPaymentProof(null);
      setError(null);
      setLoadingQr(true);

      const fetchPaymentInfo = async () => {
        try {
          const res = await api.get("/customer/payment-info");
          if (res.data.data && res.data.data.qris_image_url) {
            const rawUrl = res.data.data.qris_image_url;
            let finalPath = rawUrl;

            if (rawUrl.startsWith("http")) {
              try {
                const urlObj = new URL(rawUrl);
                finalPath = urlObj.pathname;
              } catch (e) {
                finalPath = rawUrl.replace(/^https?:\/\/[^/]+/, "");
              }
            } else if (!rawUrl.startsWith("/storage")) {
              finalPath = `/storage/${rawUrl.replace(/^\/+/, "")}`;
            }

            setQrisUrl(finalPath);
          } else {
            setError("QRIS belum diatur oleh admin.");
          }
        } catch (error) {
          setError("Gagal memuat info pembayaran.");
        } finally {
          setLoadingQr(false);
        }
      };
      fetchPaymentInfo();
    }
  }, [isOpen]);

  const handleDownload = async () => {
    if (!qrisUrl) return;
    try {
      const response = await fetch(qrisUrl);
      if (!response.ok) throw new Error("Network response was not ok");

      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `QRIS_Pesanan_${order?.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      alert("Gagal mengunduh QRIS. Pastikan file tersedia di server.");
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      if (e.target.files[0].size > 2 * 1024 * 1024) {
        alert("File terlalu besar (Max 2MB).");
        return;
      }
      setPaymentProof(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!paymentProof) return alert("Upload bukti bayar dulu.");
    setSubmitting(true);

    const formData = new FormData();
    formData.append("payment_proof", paymentProof);

    try {
      // Endpoint /customer/orders/{id}/pay digunakan untuk pembayaran awal dan resubmit
      const res = await api.post(`/customer/orders/${order.id}/pay`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.success) {
        alert(`Pembayaran ${isRejected ? "ulang berhasil dikirim!" : "berhasil dikirim!"}`);
        onSuccess();
        onClose();
      }
    } catch (err) {
      alert("Gagal kirim bukti pembayaran.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const deliveryFee = parseFloat(order?.delivery_fee || 0);
  const totalAmount = parseFloat(order?.total_amount || 0);
  const subTotal = totalAmount - deliveryFee;
  const rejectionNote = order?.rejection_reason; // Menggunakan rejection_reason dari DB

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-80 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className={`${isRejected ? "bg-red-600" : "bg-blue-700"} px-6 py-4 flex justify-between items-center text-white shadow-md z-10 transition-colors duration-300`}>
          <h2 className="text-lg font-bold flex items-center tracking-wide">
            {isRejected ? (
              <>
                <AlertCircle className="w-5 h-5 mr-3" />
                KOREKSI PEMBAYARAN
              </>
            ) : (
              <>
                <CreditCard className="w-5 h-5 mr-3" />
                PEMBAYARAN
              </>
            )}
          </h2>
          <button onClick={onClose} className={`text-white hover:bg-white/20 rounded-full p-1 transition-all`}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-grow custom-scrollbar bg-gray-50">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ALERT MERAH ALASAN ADMIN (Hanya muncul jika isRejected true) */}
            {isRejected && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl shadow-md">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <AlertTriangle className="h-5 w-5 text-red-600" aria-hidden="true" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-bold text-red-800">Catatan Admin (Wajib Baca):</h3>
                    <div className="mt-1 text-sm text-red-700">
                      <p className="italic">"{rejectionNote}"</p>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-wider">Silakan koreksi pembayaran dan upload ulang bukti.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* ============================================== */}

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <Receipt className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-gray-800">Rincian Biaya</h3>
              </div>

              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Layanan Laundry</span>
                <span className="font-bold text-gray-900">Rp {subTotal.toLocaleString("id-ID")}</span>
              </div>

              {deliveryFee > 0 && (
                <div className="flex justify-between items-center text-sm text-orange-700 bg-orange-50 p-2 rounded">
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5" />
                    <span className="font-bold">Ongkos Kirim</span>
                  </div>
                  <span className="font-bold">Rp {deliveryFee.toLocaleString("id-ID")}</span>
                </div>
              )}

              <div className="flex justify-between items-center pt-2 border-t border-dashed border-gray-300">
                <span className="text-sm font-bold text-gray-500">TOTAL</span>
                <span className="text-xl font-extrabold text-blue-700">Rp {totalAmount.toLocaleString("id-ID")}</span>
              </div>

              {deliveryFee > 0 && <p className="text-[10px] text-gray-500 italic leading-tight text-center pt-1">*Biaya antar dikenakan karena lokasi di luar radius layanan gratis.</p>}
            </div>

            <div className="bg-white border border-gray-200 p-5 rounded-xl shadow-sm">
              <h3 className="text-sm font-bold text-gray-800 flex items-center mb-4 border-b border-gray-100 pb-2">
                <QrCode className="w-4 h-4 mr-2 text-blue-600" />
                Scan QRIS
              </h3>

              <div className="flex flex-col items-center justify-center space-y-4">
                {isLoadingQr ? (
                  <div className="h-48 w-48 bg-gray-100 rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-gray-300">
                    <Clock className="w-8 h-8 animate-spin text-blue-500 mb-2" />
                    <span className="text-xs text-gray-500 font-medium">Memuat QRIS...</span>
                  </div>
                ) : qrisUrl ? (
                  <>
                    <div className="p-2 bg-white border border-gray-200 rounded-xl shadow-inner">
                      <img
                        src={qrisUrl}
                        alt="QR Code"
                        className="w-48 h-48 object-contain rounded-lg"
                        onError={(e) => {
                          e.target.onerror = null;
                          setError("Gagal load gambar");
                        }}
                      />
                    </div>
                    <button type="button" onClick={handleDownload} className="w-full text-xs bg-blue-700 text-white font-bold py-3 px-4 rounded-md hover:bg-blue-900 transition-all shadow-md active:scale-95 flex justify-center items-center">
                      <Download className="w-3.5 h-3.5 mr-2" />
                      Simpan QR Code
                    </button>
                  </>
                ) : (
                  <div className="h-40 w-full flex flex-col items-center justify-center text-red-600 bg-red-50 p-4 rounded-xl border border-red-100">
                    <p className="font-bold text-sm">QRIS Tidak Tersedia</p>
                    <p className="text-xs text-center mt-1 text-red-400">{error}</p>
                  </div>
                )}
              </div>
            </div>

            {qrisUrl && !isLoadingQr && (
              <div className="pt-2">
                <h3 className="text-sm font-bold text-gray-800 flex items-center mb-3">
                  <UploadCloud className="w-4 h-4 mr-2 text-blue-600" />
                  {isRejected ? "Upload Bukti Baru (Koreksi)" : "Bukti Transfer"}
                </h3>

                <div className="space-y-3">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*"
                    className="block w-full text-xs text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer bg-white border border-gray-300 rounded-lg"
                  />

                  {paymentProof && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-3 animate-fade-in">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold text-green-800">File Siap:</p>
                        <p className="text-xs text-green-600 truncate">{paymentProof.name}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !paymentProof}
              className={`w-full font-bold text-white py-4 rounded-md shadow-lg flex items-center justify-center transition-all ${
                isSubmitting || !paymentProof ? "bg-gray-400 cursor-not-allowed shadow-none" : isRejected ? "bg-red-600 hover:bg-red-700 shadow-red-300" : "bg-blue-700 hover:bg-blue-800 shadow-blue-300 active:scale-95"
              }`}
            >
              {isSubmitting ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-spin" /> Mengirim...
                </>
              ) : isRejected ? (
                "KIRIM ULANG BUKTI"
              ) : (
                "KONFIRMASI PEMBAYARAN"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
