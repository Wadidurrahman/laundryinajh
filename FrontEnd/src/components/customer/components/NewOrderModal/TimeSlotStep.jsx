import React, { useState } from "react";

export default function TimeSlotStep({ orderData, timeSlots, onNext, onPrev }) {
  const [selectedSlot, setSelectedSlot] = useState(orderData.timeSlot || null);

  const handleContinue = () => {
    if (!selectedSlot) return alert("Mohon pilih jadwal penjemputan.");
    onNext({ timeSlot: selectedSlot });
  };

  const formatDateIndo = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (!timeSlots || timeSlots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center h-full">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <i className="fas fa-calendar-times text-gray-400 text-2xl"></i>
        </div>
        <h3 className="text-gray-900 font-bold text-lg mb-2">Jadwal Penuh</h3>
        <p className="text-sm text-gray-500 max-w-xs px-4">Maaf, tidak ada slot penjemputan yang tersedia saat ini.</p>
        <button onClick={onPrev} className="mt-6 px-6 py-2 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200 transition-colors text-sm">
          Kembali
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-1 mb-5">
        <h3 className="text-xl font-bold text-gray-900">Pilih Waktu Jemput</h3>
        <p className="text-sm text-gray-500">Sesuaikan jadwal penjemputan dengan waktu luang Anda.</p>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pb-4 pr-1">
        {timeSlots.map((group, index) => (
          <div key={index} className="mb-6 last:mb-2">
          
            <div className="sticky top-0 bg-white z-10 py-2 mb-2 border-b border-gray-100 flex items-center gap-2">
              <i className="fas fa-calendar-day text-blue-600"></i>
              <h4 className="font-bold text-gray-900 text-sm capitalize">{formatDateIndo(group.date)}</h4>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {group.slots &&
                group.slots.map((slot) => {
                  const isSelected = selectedSlot?.slot_id === slot.slot_id && selectedSlot?.tanggal_penjemputan === slot.tanggal_penjemputan;
                  
                
                  const isDisabled = !slot.is_available;

                  return (
                    <button
                      key={`${slot.slot_id}-${slot.tanggal_penjemputan}`}
                      onClick={() => !isDisabled && setSelectedSlot(slot)}
                      disabled={isDisabled}
                      className={`relative p-3 rounded-xl border text-left transition-all w-full flex flex-col justify-between min-h-[70px] ${
                        isDisabled
                          ? "bg-gray-50 border-gray-100 opacity-60 cursor-not-allowed" // Style Mati/Disabled
                          : isSelected
                          ? "bg-blue-600 border-blue-600 text-white shadow-md transform scale-[1.01]" // Style Terpilih
                          : "bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm" // Style Normal
                      }`}
                    >
                      <div className="flex justify-between items-start w-full mb-1">
                        <p className={`font-bold text-sm ${isSelected ? "text-white" : "text-gray-900"}`}>
                          {slot.time}
                        </p>
                        {isSelected && <i className="fas fa-check-circle text-white text-xs"></i>}
                      </div>

                      <div className="mt-1">
                      
                        {slot.is_expired ? (
                           <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-gray-200 text-gray-500">Waktu Habis</span>
                        ) : slot.is_full ? (
                           <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-600">Penuh</span>
                        ) : (
                          <span className={`text-[11px] font-medium flex items-center gap-1.5 ${isSelected ? "text-blue-100" : "text-gray-500"}`}>
                            <i className={`fas fa-box-open ${isSelected ? "text-blue-200" : "text-gray-400"}`}></i>
                            Sisa {slot.sisa_kuota} Slot
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 pt-4 border-t border-gray-100 mt-auto bg-white">
        <button onClick={onPrev} className="w-1/3 py-3 rounded-xl border border-gray-300 text-gray-700 font-bold text-sm hover:bg-gray-50 transition-colors">
          Kembali
        </button>
        <button
          onClick={handleContinue}
          disabled={!selectedSlot}
          className="w-2/3 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed shadow-lg shadow-blue-200 transition-all flex justify-center items-center gap-2"
        >
          Lanjut <i className="fas fa-arrow-right"></i>
        </button>
      </div>
    </div>
  );
}