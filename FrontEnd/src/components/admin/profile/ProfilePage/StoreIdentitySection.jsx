import React from "react";
import { Store, Phone, MapPin, Globe } from "lucide-react"; // Tambah icon Globe

const StoreIdentitySection = ({ formData, onChange }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-3 bg-blue-50/50 border-b border-slate-100 flex items-center gap-2">
        <Store className="w-4 h-4 text-blue-600" />
        <h2 className="font-bold text-slate-700 text-sm uppercase">Identitas Toko</h2>
      </div>

      <div className="p-5 space-y-4">
        {/* Baris 1: Nama & Telepon */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Nama Toko</label>
            <input type="text" name="store_name" value={formData.store_name} onChange={onChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">WhatsApp / Telepon</label>
            <div className="relative">
              <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                name="store_phone"
                value={formData.store_phone}
                onChange={onChange}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none text-sm"
              />
            </div>
          </div>
        </div>

        {/* Baris 2: Alamat */}
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Alamat Lengkap</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <textarea
              name="store_address"
              rows="2"
              value={formData.store_address}
              onChange={onChange}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none resize-none text-sm"
            ></textarea>
          </div>
        </div>

        {/* Baris 3: Koordinat Peta (BARU) */}
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <div className="flex items-center gap-2 mb-3">
                <Globe className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-bold text-slate-700 uppercase">Titik Koordinat Toko</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Latitude</label>
                    <input 
                        type="text" 
                        name="store_latitude" 
                        placeholder="Contoh: -7.7956"
                        value={formData.store_latitude || ''} 
                        onChange={onChange} 
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 text-sm font-mono" 
                    />
                </div>
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Longitude</label>
                    <input 
                        type="text" 
                        name="store_longitude" 
                        placeholder="Contoh: 110.3695"
                        value={formData.store_longitude || ''} 
                        onChange={onChange} 
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 text-sm font-mono" 
                    />
                </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2 italic">
                *Tips: Buka Google Maps, klik kanan lokasi toko Anda, lalu copy angka koordinatnya.
            </p>
        </div>

      </div>
    </div>
  );
};

export default StoreIdentitySection;