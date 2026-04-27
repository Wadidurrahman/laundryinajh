import React, { useState, useEffect } from "react";
import api from "../../utils/api";
import { History, MapPin, Calendar, User, CheckCircle } from "lucide-react";

export default function DriverHistory() {
  const [historyTasks, setHistoryTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const response = await api.get("/driver/pesanan/history");
      const data = response.data.data || response.data || [];
      setHistoryTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
      case "delivered":
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200">
            <CheckCircle className="w-3.5 h-3.5" /> SELESAI
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col bg-gray-50">
      <div className="sticky top-0 z-10 px-6 py-4 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-gray-800 tracking-tight">Riwayat Tugas</h2>
            <p className="text-gray-500 text-xs font-medium mt-0.5">Daftar pesanan yang terselesaikan</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-40">
            <p className="text-gray-400 font-bold text-sm animate-pulse">Memuat riwayat...</p>
          </div>
        ) : historyTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[300px] bg-white border-2 border-dashed border-gray-200 rounded-xl">
            <div className="p-3 bg-gray-50 rounded-full mb-2">
              <History className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-400 font-bold text-sm">Belum ada riwayat</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {historyTasks.map((order) => (
              <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-bold text-gray-900">Order #{order.id}</span>
                    {getStatusBadge(order.status)}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-gray-600">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-medium">{order.customer_name}</span>
                    </div>
                    <div className="flex items-start gap-2 text-gray-500">
                      <MapPin className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                      <span className="text-xs leading-snug">{order.address || "Alamat tidak tersedia"}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-gray-100 pt-3 sm:pt-0 gap-1 min-w-[140px]">
                  <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDate(order.updated_at || order.created_at)}</span>
                  </div>
                  <div className="text-right mt-1">
                    <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">LAYANAN</span>
                    <span className="block text-sm font-bold text-blue-700">{order.service || "-"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
