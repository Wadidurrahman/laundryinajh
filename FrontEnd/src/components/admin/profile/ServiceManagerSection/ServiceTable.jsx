import React from "react";
import { Trash2, Package } from "lucide-react";

const ServiceRow = ({ service, onChange, onDelete, formatNumber }) => {
  return (
    <tr
      className={`
        group transition-all duration-200 border-b border-slate-100 last:border-0
        ${service.isNew ? "bg-blue-50/50 hover:bg-blue-50" : "hover:bg-slate-50"}
      `}
    >
      <td className="px-6 py-3 align-middle">
        <div className="space-y-1">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Package className={`h-4 w-4 ${service.isNew ? "text-blue-500" : "text-slate-400"}`} />
            </div>
            <input
              type="text"
              value={service.name}
              onChange={(e) => onChange(service.id, "name", e.target.value)}
              className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-md leading-4 bg-white placeholder-slate-400 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              placeholder="Nama Layanan"
            />
          </div>
          <input
            type="text"
            value={service.description || ""}
            onChange={(e) => onChange(service.id, "description", e.target.value)}
            className="block w-full px-1 py-0.5 border-none bg-transparent text-xs text-slate-500 placeholder-slate-300 focus:ring-0"
            placeholder="Tambahkan deskripsi singkat..."
          />
        </div>
      </td>

      <td className="px-6 py-3 align-middle">
        <div className="relative rounded-md shadow-sm group-focus-within:ring-2 ring-blue-500/20">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none bg-slate-50 rounded-l-md border border-r-0 border-slate-200">
            <span className="text-slate-500 text-xs font-bold px-1">Rp</span>
          </div>
          <input
            type="text"
            value={formatNumber(service.price)}
            onChange={(e) => onChange(service.id, "price", e.target.value)}
            className="block w-full pl-12 pr-3 py-2 border border-slate-200 rounded-md text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-0 transition-colors"
            placeholder="0"
          />
        </div>
      </td>

      <td className="px-6 py-3 align-middle">
        <select
          value={service.unit}
          onChange={(e) => onChange(service.id, "unit", e.target.value)}
          className="block w-full pl-3 pr-8 py-2 text-sm border border-slate-200 rounded-md text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer hover:border-slate-300 transition-colors"
        >
          <option value="kg">Per Kg</option>
          <option value="pcs">Per Pcs</option>
          <option value="m²">Per Meter²</option>
          <option value="set">Per Set</option>
        </select>
      </td>

      <td className="px-6 py-3 align-middle">
        <div className="relative rounded-md shadow-sm max-w-[120px] mx-auto">
          <input
            type="number"
            min="1"
            value={service.duration}
            onChange={(e) => onChange(service.id, "duration", e.target.value)}
            className="block w-full pr-12 pl-3 py-2 border border-slate-200 rounded-md text-sm text-center text-slate-700 font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
          <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none bg-slate-50 rounded-r-md border border-l-0 border-slate-200 h-full mt-[1px] mb-[1px] mr-[1px]">
            <span className="text-slate-500 text-[10px] font-bold px-2">JAM</span>
          </div>
        </div>
      </td>

      <td className="px-6 py-3 align-middle text-center">
        <button
          onClick={() => onChange(service.id, "is_active", !service.is_active)}
          className={`
            relative inline-flex flex-shrink-0 h-5 w-9 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
            ${service.is_active ? "bg-emerald-500" : "bg-slate-300"}
          `}
        >
          <span aria-hidden="true" className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 ${service.is_active ? "translate-x-4" : "translate-x-0"}`} />
        </button>
      </td>

      <td className="px-6 py-3 align-middle text-right">
        <button onClick={() => onDelete(service)} className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-all duration-200" title="Hapus Layanan">
          <Trash2 className="h-4 w-4" />
        </button>
      </td>
    </tr>
  );
};

const ServiceTable = ({ services, onChange, onDelete, formatNumber }) => {
  return (
    <div className="overflow-x-auto min-h-[400px]">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-[30%]">
              Nama Layanan
            </th>
            <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-[20%]">
              Harga
            </th>
            <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-[15%]">
              Satuan
            </th>
            <th scope="col" className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-[15%]">
              Estimasi
            </th>
            <th scope="col" className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-[10%]">
              Status
            </th>
            <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider w-[10%]">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-100">
          {services.map((service) => (
            <ServiceRow key={service.id} service={service} onChange={onChange} onDelete={onDelete} formatNumber={formatNumber} />
          ))}

          {services.length === 0 && (
            <tr>
              <td colSpan="6" className="px-6 py-20 text-center">
                <div className="flex flex-col items-center justify-center text-slate-400">
                  <div className="bg-slate-50 p-4 rounded-full mb-3">
                    <Package className="h-8 w-8 text-slate-300" />
                  </div>
                  <p className="text-sm font-medium text-slate-600">Belum ada layanan</p>
                  <p className="text-xs text-slate-400 mt-1">Klik tombol "Tambah Layanan Baru" di kiri atas</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ServiceTable;
