import React from "react";
import { QrCode, UploadCloud, Trash2, Info } from "lucide-react";

const QrisSection = ({ onFileChange, qrisPreview, onClearQris }) => {
  // HAPUS class 'h-full' dari div utama
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-5 py-3 bg-blue-50/50 border-b border-slate-100 flex items-center gap-2">
        <QrCode className="w-4 h-4 text-blue-600" />
        <h2 className="font-bold text-slate-700 text-sm uppercase">Pembayaran Digital</h2>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col">
        <div className="bg-blue-50 rounded-lg p-3 mb-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
          <p className="text-xs text-blue-700 leading-relaxed">
            Hanya menerima pembayaran via <strong>QRIS</strong>. Pastikan kode jelas.
          </p>
        </div>

        <div className="flex flex-col">
          <label className="block text-xs font-bold text-slate-500 text-center mb-3 uppercase tracking-wide">Upload QR Code</label>

          <div
            className={`
            flex flex-col items-center justify-center 
            border-2 border-dashed rounded-xl p-4 transition-all relative min-h-[180px]
            ${qrisPreview ? "border-blue-300 bg-blue-50/20" : "border-slate-300 hover:bg-slate-50 hover:border-blue-400"}
          `}
          >
            {qrisPreview ? (
              <div className="relative w-full flex items-center justify-center group">
                <img src={qrisPreview} alt="QRIS Preview" className="max-h-48 w-auto object-contain rounded-lg shadow-sm" />
                <button onClick={onClearQris} className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-2 shadow-lg hover:bg-red-600 transition-transform hover:scale-110 z-10">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="text-center pointer-events-none p-2">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mx-auto mb-2">
                  <UploadCloud className="w-6 h-6 text-blue-500" />
                </div>
                <h3 className="text-xs font-semibold text-slate-700 mb-1">Upload QRIS</h3>
                <p className="text-[10px] text-slate-400">Format: JPG/PNG</p>
              </div>
            )}

            <input type="file" accept="image/*" onChange={onFileChange} disabled={!!qrisPreview} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default QrisSection;
