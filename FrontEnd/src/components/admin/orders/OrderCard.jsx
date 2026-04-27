import React from "react";

function OrderCard({ order, onAdvanceStatus, onOpenVerification }) {
  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(number);
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case "pending":
        return { badge: "bg-gray-100 text-gray-700", text: "MENUNGGU DRIVER KONFIRM", action: null };
      case "confirmed":
        return { badge: "bg-blue-100 text-blue-800", text: "MENUNGGU DRIVER JEMPUT", action: null };
      case "on_pickup":
        return { badge: "bg-yellow-100 text-yellow-800", text: "DRIVER SEDANG JEMPUT", action: null };
      case "awaiting_payment":
        return {
          badge: "bg-yellow-50 text-yellow-700",
          text: "PERLU DITAGIH",
          action: null,
        };
      case "awaiting_verification":
        return {
          badge: "bg-blue-600 text-white font-bold",
          text: "VERIFIKASI PEMBAYARAN",
          action: { text: "Verifikasi Pembayaran", icon: "fas fa-check-double", handler: () => onOpenVerification(order), className: "bg-blue-700 hover:bg-blue-800" },
        };
      case "picked_up":
      case "processing":
        return {
          badge: "bg-indigo-600 text-white",
          text: "SEDANG DIPROSES",
          action: { text: "Siap Antar", icon: "fas fa-shipping-fast", handler: () => onAdvanceStatus(order.id), className: "bg-indigo-600 hover:bg-indigo-700" },
        };
      case "ready_delivery":
        return { badge: "bg-green-100 text-green-800", text: "MENUNGGU DRIVER ANTAR", action: null };
      case "completed":
        return { badge: "bg-gray-600 text-white", text: "SELESAI", action: null };
      default:
        return { badge: "bg-gray-100 text-gray-500", text: status.toUpperCase(), action: null };
    }
  };

  const info = getStatusInfo(order.status);
  const isUrgent = order.deadline && new Date(order.deadline) < new Date(new Date().getTime() + 24 * 60 * 60 * 1000);
  const isLoading = order.advancing;

  return (
    <div className={`border-2 rounded-xl p-4 mb-4 bg-white shadow-lg transition duration-300 ease-in-out hover:shadow-xl ${isUrgent ? "border-red-500 bg-red-50" : "border-gray-200"}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="space-y-1">
          <h3 className="font-extrabold text-xl text-gray-900">PESANAN #{order.id}</h3>
          <p className="text-gray-600 text-sm">
            {order.customer_name} | {order.phone}
          </p>
        </div>
        <div className="flex flex-col items-end space-y-1">
          <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-md ${info.badge}`}>{info.text}</span>
          {isUrgent && <span className="text-red-600 font-medium text-xs">PRIORITAS (DEADLINE DEKAT)</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t pt-4 text-sm text-gray-700">
        <div className="flex flex-col">
          <span className="font-semibold text-gray-500">Layanan</span>
          <span>{order.service}</span>
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-gray-500">Berat (kg)</span>
          <span className="font-bold">{order.weight > 0 ? order.weight : "Belum ditimbang"}</span>
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-gray-500">Total Tagihan</span>
          <span className={`font-bold ${order.total_amount > 0 ? "text-blue-600" : "text-gray-500"}`}>{formatRupiah(order.total_amount)}</span>
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-gray-500">Jadwal Jemput</span>
          <span>{order.pickup_date}</span>
        </div>
      </div>

      <div className="border-t mt-4 pt-4 flex justify-end">
        {info.action && (
          <button onClick={info.action.handler} disabled={isLoading} className={`px-5 py-2 rounded-lg text-sm font-bold shadow-md text-white transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${info.action.className}`}>
            {isLoading ? <i className="fas fa-spinner fa-spin mr-2"></i> : <i className={`${info.action.icon} mr-2`}></i>}
            {info.action.text}
          </button>
        )}
      </div>
    </div>
  );
}

export default OrderCard;
