import React, { useState } from "react";
import api from "../../utils/api";

const STATUS_CONFIG = {
  pending: { label: "MENUNGGU", css: "bg-gray-100 text-gray-600 border-gray-200" },
  processing: { label: "DIPROSES", css: "bg-blue-100 text-blue-700 border-blue-200" },
  ready_delivery: { label: "SIAP DIANTAR", css: "bg-blue-50 text-blue-600 border-blue-200" },
  picked_up: { label: "DIJEMPUT DRIVER", css: "bg-indigo-50 text-indigo-600 border-indigo-200" },
  confirmed: { label: "DRIVER OTW", css: "bg-amber-50 text-amber-600 border-amber-200" },
  completed: { label: "SELESAI", css: "bg-green-100 text-green-700 border-green-200" },
  cancelled: { label: "DIBATALKAN", css: "bg-red-100 text-red-700 border-red-200" },
  rejected: { label: "DITOLAK", css: "bg-red-100 text-red-700 border-red-200" },
};

export default function TrackOrder() {
  const [orderId, setOrderId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!orderId) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await api.get(`/public/track-order?order_id=${orderId}`);
      if (res.data.success) {
        setResult(res.data.data);
      } else {
        setError("Data pesanan tidak ditemukan di sistem.");
      }
    } catch (err) {
      setError("Gagal terhubung ke server atau ID salah.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    return STATUS_CONFIG[status] || { label: status, css: "bg-gray-100 text-gray-600" };
  };

  const formatDateID = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";
    
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const statusInfo = result ? getStatusStyle(result.status) : {};

  return (
    <div className="bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 border-y border-gray-100 min-h-[60vh]">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-wide">Lacak Pesanan</h2>
          <p className="text-sm text-gray-500 mt-2">Masukkan Nomor Invoice (Contoh: INV-00025)</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-grow">
              <input
                type="text"
                placeholder="Contoh: INV-0001"
                className="w-full pl-4 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-gray-900 placeholder-gray-400 transition-all uppercase"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors uppercase tracking-wider text-sm disabled:opacity-70 disabled:cursor-not-allowed shadow-sm whitespace-nowrap"
            >
              {loading ? "Mencari..." : "Cek Status"}
            </button>
          </form>
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-medium rounded-lg animate-fade-in flex items-center justify-center">
            <i className="fas fa-exclamation-circle mr-2"></i> {error}
          </div>
        )}

        {result && (
          <div className="mt-8 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden animate-fade-in-up">
            <div className="bg-blue-600 px-6 py-4 flex justify-between items-center text-white">
              <div>
                <span className="text-blue-100 text-[10px] uppercase tracking-widest block">INVOICE</span>
                <span className="font-mono text-xl font-bold">#{result.id}</span>
              </div>
              <div className={`px-4 py-1.5 rounded-full text-[10px] font-extrabold tracking-wider border ${statusInfo.css.replace("bg-", "bg-white/95 text-").replace("border-", "border-transparent ")}`}>
                {statusInfo.label}
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                <div className="col-span-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Pelanggan</span>
                  <span className="text-gray-900 font-bold text-lg block truncate">{result.customer_name}</span>
                </div>

                <div className="col-span-1 text-right">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Estimasi Selesai</span>
                  <span className="text-gray-900 font-medium bg-yellow-50 px-2 py-0.5 rounded border border-yellow-100">
                    {formatDateID(result.deadline)}
                  </span>
                </div>

                <div className="col-span-2 border-t border-dashed border-gray-200 my-2"></div>

                <div className="col-span-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Layanan</span>
                  <span className="text-blue-600 font-bold text-sm">{result.service}</span>
                </div>

                <div className="col-span-1 text-right">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Total Tagihan</span>
                  <span className="text-gray-900 font-extrabold text-xl">
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                      minimumFractionDigits: 0,
                    }).format(result.total_amount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 text-center">
              <p className="text-[10px] text-gray-400">
                &copy; {new Date().getFullYear()} Milano Laundry. Terima kasih atas kepercayaan Anda.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}