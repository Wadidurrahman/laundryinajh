import React from "react";
import { AlertTriangle, MapPin, DollarSign, Clock, Package } from "lucide-react"; 

export default function CustomerOrderCard({ order, onTrackOrder, onPayNow, onCancelOrder }) {
  
  // order.status === 'rejected' 
  const status = order.status;
  const isRejected = status === "rejected";
  const isAwaitingPayment = status === "awaiting_payment";

  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number);
  };

  const formatDate = (dateString) => {
    const options = { weekday: "short", day: "numeric", month: "short", year: "numeric" };
    return new Date(dateString).toLocaleDateString("id-ID", options);
  };


  const getStatusStyle = (status) => {
    switch (status) {
      case "pending":
      case "cancelled":
        return "bg-gray-100 text-gray-700 border-gray-200";
      case "confirmed":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "picked_up":
      case "processing":
      case "ready_delivery":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "awaiting_payment":
        return "bg-red-50 text-red-700 border-red-200 font-bold";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-400 font-bold animate-pulse";
      case "delivered":
        return "bg-green-50 text-green-700 border-green-200";
      default:
        return "bg-gray-50 text-gray-600";
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: "Menunggu Konfirmasi",
      confirmed: "Dikonfirmasi",
      picked_up: "Dijemput Driver",
      processing: "Sedang Dicuci",
      ready_delivery: "Siap Diantar",
      awaiting_payment: "Belum Dibayar",
      rejected: "DITOLAK (Koreksi)",
      delivered: "Selesai",
      cancelled: "Dibatalkan",
    };
    return labels[status] || status;
  };
  // END: GET STATUS STYLE & LABEL LOGIC

  const displayId = order.invoice_id || order.id.toString().padStart(6, "0").slice(-6);
  const deliveryFee = parseFloat(order.delivery_fee || 0);
  const totalAmount = parseFloat(order.total_amount || 0);

  let actionButton;
  const buttonBaseClass = "flex-1 sm:flex-none px-6 py-2.5 text-sm font-bold rounded-lg transition-all shadow-sm";

  if (isRejected) {
    actionButton = (
      <button
        onClick={() => onPayNow(order)}
        className={`${buttonBaseClass} bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-300 active:scale-[0.98] flex items-center justify-center gap-1`}
      >
        <AlertTriangle className="w-4 h-4" /> KOREKSI PEMBAYARAN
      </button>
    );
  } else if (isAwaitingPayment) {
    actionButton = (
      <button onClick={() => onPayNow(order)} className={`${buttonBaseClass} text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200 active:scale-[0.98] animate-pulse`}>
        Bayar Sekarang
      </button>
    );
  } else {
    actionButton = (
      <button onClick={() => onTrackOrder(order)} className={`${buttonBaseClass} bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 rounded-md`}>
        Lacak
      </button>
    );
  }

  return (
    <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
      {isRejected && order.rejection_reason && (
        <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-3 rounded-r-lg text-xs text-red-800 font-medium flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>
            **DITOLAK.** Admin mencatat: <span className="font-bold italic">{order.rejection_reason}</span>. Klik **KOREKSI PEMBAYARAN** di kanan bawah.
          </span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-5">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded border border-gray-200">#{displayId}</span>
            <span className={`text-xs px-3 py-1 rounded-full border ${getStatusStyle(status)}`}>{getStatusLabel(status)}</span>
          </div>

          <div>
            <h3 className="font-bold text-gray-900 text-lg leading-tight">{order.service_name || order.service || "Layanan Laundry"}</h3>
            <p className="text-xs text-gray-500 mt-1 flex items-center font-medium">
              <Clock className="w-3.5 h-3.5 mr-1.5" />
              {formatDate(order.created_at)}
            </p>
          </div>

          {order.weight > 0 && (
            <div className="inline-flex items-center text-xs font-bold text-gray-700 bg-gray-50 px-2 py-1 rounded border border-gray-100 mt-1">
              <Package className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
              {order.weight} Kg
            </div>
          )}
        </div>

        <div className="flex flex-col items-start sm:items-end justify-between gap-4 w-full sm:w-auto border-t sm:border-0 border-gray-100 pt-4 sm:pt-0 mt-2 sm:mt-0">
          <div className="text-left sm:text-right w-full">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Total Tagihan</p>
            <p className="text-xl font-extrabold text-blue-700 tracking-tight">{formatRupiah(totalAmount)}</p>

            {deliveryFee > 0 && (
              <div className="mt-1 text-right">
                <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded font-bold">+ Ongkir {formatRupiah(deliveryFee)}</span>
              </div>
            )}
          </div>

          <div className="flex gap-3 w-full sm:w-auto"> 
            {/* Hanya Muncul Jika Status Pending */}
            {status === 'pending' && (
              <button 
                onClick={onCancelOrder}
                className="px-4 py-2.5 text-sm font-bold text-red-600 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 transition-all flex items-center gap-1"
              >
                 Batalkan
              </button>
            )}
            {actionButton}

          </div>
        </div>
      </div>

      {deliveryFee > 0 && !isRejected && order.status === "awaiting_payment" && (
        <div className="mt-4 bg-orange-50 border-l-4 border-orange-400 p-3 rounded-r text-xs text-orange-800 font-medium flex items-start gap-2">
          <MapPin className="w-3.5 h-3.5 mt-0.5" />
          <span>Biaya antar dikenakan karena lokasi di luar radius layanan gratis.</span>
        </div>
      )}
    </div>
  );
}