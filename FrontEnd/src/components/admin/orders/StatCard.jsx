import React from "react";

const formatIDR = (val) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(val);

export default function StatsCards({ stats }) {
  const data = stats || { today_orders: 0, total_revenue: 0, active_process: 0 };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 z-50">
      <div className="bg-white p-5 rounded-lg border border-gray-300 shadow-md flex items-center justify-between group hover:border-blue-600 transition-all">
        <div>
          <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Pesanan Hari Ini</p>
          <p className="text-4xl font-extrabold text-gray-900">{data.today_orders}</p>
        </div>
        <div className="w-14 h-14 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center text-2xl border border-blue-300">
          <i className="fas fa-shopping-bag"></i>
        </div>
      </div>

      <div className="bg-white p-5 rounded-lg border border-gray-300 shadow-md flex items-center justify-between group hover:border-green-600 transition-all">
        <div>
          <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Total Revenue</p>
          <p className="text-3xl font-extrabold text-gray-900">{formatIDR(data.total_revenue)}</p>
        </div>
        <div className="w-14 h-14 rounded-md bg-green-50 text-green-600 flex items-center justify-center text-2xl border border-green-300">
          <i className="fas fa-coins"></i>
        </div>
      </div>

      <div className="bg-white p-5 rounded-lg border border-gray-300 shadow-md flex items-center justify-between group hover:border-blue-600 transition-all">
        <div>
          <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Proses Aktif</p>
          <p className="text-4xl font-extrabold text-gray-900">{data.active_process}</p>
        </div>
        <div className="w-14 h-14 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center text-2xl border border-blue-300">
          <i className="fas fa-sync"></i>
        </div>
      </div>
    </div>
  );
}
