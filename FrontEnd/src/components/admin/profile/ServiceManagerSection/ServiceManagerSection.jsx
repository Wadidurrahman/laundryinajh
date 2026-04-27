import React, { useState } from "react";
import { useServices } from "../../../../hooks/useServices";
import { Trash2, Plus, Save, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import ServiceTable from "./ServiceTable";

const ServiceManagerSection = () => {
  const { services, isLoading, isSaving, isDirty, error, success, handleServiceChange, handleAddNewService, setServiceToDelete, serviceToDelete, handleConfirmDelete, handleSaveServices, formatNumber } = useServices();

  const currentServices = services; // Tampilkan semua data

  const onAddNew = () => {
    handleAddNewService();
    // Tidak perlu logika pagination
  };

  if (isLoading) {
    return (
      <div className="flex h-40 flex-col items-center justify-center bg-white rounded-xl border border-gray-200 shadow-sm">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="mt-3 text-gray-500 font-medium text-sm">Memuat data layanan...</span>
      </div>
    );
  }

  return (
    <div className="w-full animate-fadeIn space-y-3">
      {/* Area Notifikasi */}
      <div className="space-y-2">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 flex items-start rounded-lg shadow-sm">
            <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Gagal Menyimpan</h4>
              <p className="text-sm mt-1 opacity-90">{error}</p>
            </div>
          </div>
        )}
        {success && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-start rounded-lg shadow-sm">
            <CheckCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Berhasil</h4>
              <p className="text-sm mt-1 opacity-90">{success}</p>
            </div>
          </div>
        )}
      </div>

      {/* KARTU UTAMA: Menggunakan Flex Column untuk Layout Penuh */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200 flex flex-col h-[70vh] overflow-hidden">
        {/* HEADER (Sticky Top) */}
        <header className="p-4 border-b border-gray-100 flex justify-between items-center bg-white flex-shrink-0">
          <div className="flex items-center space-x-4">
            <h3 className="text-xl font-bold text-gray-900">Daftar Layanan ({services.length})</h3>

            {isDirty && (
              <div className="flex items-center text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
                <span className="w-2 h-2 bg-amber-500 rounded-full mr-1 animate-pulse"></span>
                Perubahan belum disimpan
              </div>
            )}
          </div>

          {/* TOMBOL TAMBAH BARU */}
          <button
            onClick={onAddNew}
            className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-lg font-medium text-sm text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-sm transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 mr-2" />
            Tambah Baru
          </button>
        </header>

        {/* TABEL LAYANAN (AREA SCROLL INDEPENDEN) */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <ServiceTable services={currentServices} onChange={handleServiceChange} onDelete={setServiceToDelete} formatNumber={formatNumber} />
        </div>

        {/* FOOTER (Sticky Bottom) - Hanya Tombol Simpan */}
        <div className="p-4 border-t border-gray-100 bg-white flex justify-end items-center flex-shrink-0">
          <button
            onClick={handleSaveServices}
            disabled={!isDirty || isSaving}
            className={`
                inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg shadow-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 transition-all
                ${isDirty ? "bg-blue-600 hover:bg-blue-700 shadow-blue-300/50" : "bg-gray-300 cursor-not-allowed opacity-80"}
              `}
          >
            {isSaving ? <Loader2 className="-ml-1 mr-2 h-4 w-4 animate-spin" /> : <Save className="-ml-1 mr-2 h-4 w-4" />}
            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </div>

      {/* Modal Konfirmasi Hapus */}
      {serviceToDelete && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4 transition-all duration-300">
          <div className="bg-white rounded-xl px-6 pt-8 pb-6 text-left overflow-hidden shadow-2xl transform transition-all sm:max-w-md sm:w-full border border-gray-100">
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center justify-center h-14 w-14 rounded-full bg-red-50 mb-4">
                <Trash2 className="h-7 w-7 text-red-600" />
              </div>
              <h3 className="text-xl leading-6 font-bold text-gray-900 mb-2">Hapus Layanan?</h3>
              <p className="text-sm text-gray-500 px-4">
                Anda akan menghapus layanan <span className="font-bold text-gray-800">{serviceToDelete.name || "Baru"}</span>. Tindakan ini permanen dan tidak dapat dibatalkan.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                className="w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                onClick={() => setServiceToDelete(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-red-600 text-sm font-medium text-white hover:bg-red-700 transition-colors"
                onClick={handleConfirmDelete}
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceManagerSection;
