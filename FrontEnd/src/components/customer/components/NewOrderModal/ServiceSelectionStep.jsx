import React, { useState } from "react";

export default function ServiceSelectionStep({ orderData, services, onNext }) {
  const [selectedServiceId, setSelectedServiceId] = useState(orderData.service?.id || "");

  if (!services || services.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-gray-400">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-medium">Memuat layanan...</p>
      </div>
    );
  }

  const handleNext = () => {
    if (!selectedServiceId) return alert("Mohon pilih jenis layanan.");
    const selectedService = services.find((s) => s.id === selectedServiceId);
    onNext({ service: selectedService });
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-1 mb-4">
        <h3 className="text-xl font-bold text-gray-900">Pilih Layanan</h3>
        <p className="text-sm text-gray-500">Tentukan jenis laundry yang Anda butuhkan.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 overflow-y-auto custom-scrollbar pb-4">
        {services.map((service) => (
          <div
            key={service.id}
            onClick={() => setSelectedServiceId(service.id)}
            className={`relative flex items-center p-4 rounded-xl border transition-all cursor-pointer group ${
              selectedServiceId === service.id ? "border-blue-600 bg-blue-50 shadow-md ring-1 ring-blue-600" : "border-gray-200 hover:border-blue-400 hover:bg-gray-50"
            }`}
          >
            <div className={`w-12 h-12 flex items-center justify-center rounded-lg mr-4 transition-colors ${selectedServiceId === service.id ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-600"}`}>
              <i className={service.icon || "fas fa-tshirt text-lg"}></i>
            </div>

            <div className="flex-1">
              <h4 className={`font-bold text-base ${selectedServiceId === service.id ? "text-blue-900" : "text-gray-900"}`}>{service.name}</h4>
              <div className="flex items-center gap-3 mt-1">
                <p className={`text-sm font-bold ${selectedServiceId === service.id ? "text-blue-700" : "text-gray-700"}`}>
                  Rp {service.price.toLocaleString("id-ID")} / {service.unit}
                </p>
                {service.duration && (
                  <span className="flex items-center text-xs font-medium text-gray-500 bg-white px-2 py-0.5 rounded-md border border-gray-200">
                    <i className="fas fa-clock mr-1 text-blue-500"></i> {service.duration} {service.unit_time || ""}
                  </span>
                )}
              </div>
            </div>

            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ml-2 ${selectedServiceId === service.id ? "border-blue-600" : "border-gray-300"}`}>
              {selectedServiceId === service.id && <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-4 border-t border-gray-100">
        <button onClick={handleNext} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2">
          Lanjut <i className="fas fa-arrow-right"></i>
        </button>
      </div>
    </div>
  );
}
