import React from "react";
import { MapPin, User, ChevronRight, Hash, Scale } from "lucide-react";

const DriverOrderCard = ({ order, onConfirm, onViewDetail, onOpenBilling, isHistory }) => {
  const getStatusStyle = (status) => {
    switch (status) {
      case "pending":
        return "text-slate-600 bg-slate-100 border-slate-200";
      case "confirmed":
        return "text-blue-700 bg-blue-50 border-blue-200";
      case "on_pickup":
        return "text-amber-700 bg-amber-50 border-amber-200";
      case "picked_up":
        return "text-indigo-700 bg-indigo-50 border-indigo-200";
      case "ready_delivery":
        return "text-emerald-700 bg-emerald-50 border-emerald-200";
      case "delivered":
      case "completed":
        return "text-slate-700 bg-slate-100 border-slate-200";
      case "cancelled":
        return "text-red-700 bg-red-50 border-red-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: "BARU",
      confirmed: "JEMPUT",
      on_pickup: "OTW",
      picked_up: "SIAP TIMBANG",
      ready_delivery: "ANTAR",
      delivered: "SELESAI",
      completed: "SELESAI",
      cancelled: "BATAL",
    };
    return labels[status] || status.toUpperCase();
  };

  const renderActionButton = () => {
    if (order.status === "pending") {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onConfirm(order);
          }}
          className="relative z-10 w-full p-2 bg-blue-600 text-white text-[11px] font-bold uppercase tracking-wider rounded-md hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          Konfirmasi Jemputan
        </button>
      );
    }

    if (order.status === "picked_up") {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenBilling(order);
          }}
          className="relative z-10 w-full py-2 bg-indigo-600 text-white text-[11px] font-bold uppercase tracking-wider rounded-md hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-sm animate-pulse cursor-pointer"
        >
          TIMBANG & TAGIH
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onViewDetail(order);
        }}
        className="relative z-10 w-full py-2 bg-white border border-blue-200 text-blue-700 text-[11px] font-bold uppercase tracking-wider rounded-md hover:bg-blue-50 hover:border-blue-300 transition-colors flex items-center justify-center gap-1 cursor-pointer"
      >
        LIHAT DETAIL <ChevronRight className="w-3.5 h-3.5" />
      </button>
    );
  };

  return (
    <div className={`relative bg-white border border-slate-200 rounded-md shadow-sm hover:shadow-md transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4 ${isHistory ? "opacity-75" : ""}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1.5">
          <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide border ${getStatusStyle(order.status)}`}>{getStatusLabel(order.status)}</span>
          <div className="flex items-center gap-1 text-slate-400">
            <Hash className="w-3 h-3" />
            <span className="text-xs font-bold tracking-wide">ID: {order.id}</span>
          </div>
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider ml-auto sm:ml-0 bg-blue-50 px-2 py-0.5 rounded-sm">{order.service}</span>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <h3 className="text-sm font-bold text-slate-800 truncate">{order.customer_name}</h3>
          </div>

          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
            <p className="text-xs text-slate-600 font-medium leading-snug line-clamp-1">{order.address || "Alamat tidak tersedia"}</p>
          </div>
        </div>
      </div>

      <div className="min-w-[150px] flex-shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">{renderActionButton()}</div>
    </div>
  );
};

export default DriverOrderCard;
