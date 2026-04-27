import React from "react";

export default function OrderConfirmationStep({ orderData, onConfirmOrder, onPrev, isSubmitting }) {
  const { service, timeSlot, location, customerName } = orderData;

  const formattedDate = timeSlot?.tanggal_penjemputan
    ? new Date(timeSlot.tanggal_penjemputan).toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="mb-4 text-center">
        <h3 className="text-xl font-bold text-gray-900">Konfirmasi Pesanan</h3>
        <p className="text-sm text-gray-500">Pastikan data berikut sudah benar.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-5">
        <div className="p-4 border-b border-gray-100 flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <i className="fas fa-user-check"></i>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase">Informasi Pelanggan</p>
            <p className="text-gray-900 font-bold text-sm">{customerName || "Nama tidak diisi"}</p>
            <p className="text-sm text-gray-600">{location?.phone || "-"}</p>
          </div>
        </div>

        <div className="p-4 border-b border-gray-100 flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <i className="fas fa-tshirt"></i>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase">Layanan</p>
            <p className="text-gray-900 font-bold">{service?.name || "-"}</p>
            <p className="text-xs text-blue-600 font-medium bg-blue-50 inline-block px-1.5 py-0.5 rounded mt-1">{service?.duration ? `Estimasi: ${service.duration} ${service.unit_time || ""}` : "Reguler"}</p>
          </div>
        </div>

        <div className="p-4 border-b border-gray-100 flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <i className="fas fa-calendar-alt"></i>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase">Waktu Jemput</p>
            <p className="text-gray-900 font-bold text-sm">{formattedDate}</p>
            <p className="text-xs text-gray-600">
              {timeSlot?.start_time?.slice(0, 5)} - {timeSlot?.end_time?.slice(0, 5)}
            </p>
          </div>
        </div>

        <div className="p-4 border-b border-gray-100 flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <i className="fas fa-map-marker-alt"></i>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase">Alamat Jemput</p>
            <p className="text-gray-900 font-bold text-sm line-clamp-2 leading-relaxed">{location?.detailAddress || "-"}</p>
          </div>
        </div>


        <div className="p-4 flex items-start gap-4 bg-orange-50/50">
          <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
            <i className="fas fa-truck"></i>
          </div>
          <div className="flex-1">
             <div className="flex justify-between items-center">
                <div>
                    <p className="text-xs text-gray-500 font-bold uppercase">Biaya Antar Jemput</p>
                    <p className="text-xs text-gray-400">Jarak: {orderData.distance || 0} KM</p>
                </div>
                <div className="text-right">
                    {orderData.deliveryFee === 0 ? (
                        <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">GRATIS</span>
                    ) : (
                        <span className="text-orange-600 font-bold">Rp {orderData.deliveryFee?.toLocaleString()}</span>
                    )}
                </div>
             </div>
          </div>
        </div>

      </div>

      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-4">
        <div className="flex gap-3">
          <i className="fas fa-info-circle text-blue-600 mt-0.5"></i>
          <p className="text-xs text-gray-600 leading-relaxed">Pesanan tidak dapat dibatalkan via aplikasi. Berat & total biaya akan dihitung real oleh driver.</p>
        </div>
      </div>

      <div className="mt-auto flex gap-3 pt-2">
        <button onClick={onPrev} disabled={isSubmitting} className="w-1/3 py-3 rounded-xl border border-gray-300 text-gray-700 font-bold text-sm hover:bg-gray-50 transition-colors">
          Kembali
        </button>
        <button onClick={onConfirmOrder} disabled={isSubmitting} className="w-2/3 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all flex justify-center items-center gap-2">
          {isSubmitting ? <i className="fas fa-circle-notch fa-spin"></i> : "Konfirmasi Order"}
        </button>
      </div>
    </div>
  );
}