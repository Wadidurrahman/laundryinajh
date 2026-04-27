import React, { useEffect, useState, useCallback } from "react";
import api from "../../../../utils/api";
import ServiceSelectionStep from "./ServiceSelectionStep";
import LocationPinStep from "./LocationPinStep";
import TimeSlotStep from "./TimeSlotStep";
import OrderConfirmationStep from "./OrderConfirmationStep";

export default function NewOrderModal({ isOpen, onClose, onOrderCreated, user }) {
  const [step, setStep] = useState(1);
  const [orderData, setOrderData] = useState({});
  const [isSubmitting, setSubmitting] = useState(false);
  const [services, setServices] = useState(null);
  const [timeSlots, setTimeSlots] = useState(null);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [hasDataError, setHasDataError] = useState(false);

  const totalSteps = 4;
  const stepTitles = ["Pilih Layanan", "Lokasi Jemput", "Waktu Jemput", "Konfirmasi"];

  const resetForm = useCallback(() => {
    setStep(1);
    setOrderData({});
    setServices(null);
    setTimeSlots(null);
    setHasDataError(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      const fetchInitialData = async () => {
        setIsLoadingData(true);
        setHasDataError(false);
        try {
          // --- PERBAIKAN BUG SLOT (NO CACHE) ---
          const timestamp = new Date().getTime();

          const [servicesRes, timeSlotsRes] = await Promise.all([
            api.get("/customer/services"),
            api.get(`/customer/timeslots?_t=${timestamp}`) 
          ]);

          setServices(servicesRes.data.data || []);
          setTimeSlots(timeSlotsRes.data.data || []);
        } catch (error) {
          console.error("Gagal memuat data:", error);
          setHasDataError(true);
        } finally {
          setIsLoadingData(false);
        }
      };
      fetchInitialData();
    } else {
      resetForm();
    }
  }, [isOpen, resetForm]);

  const handleNext = (data) => {
    // Menggabungkan data baru dengan data order yang sudah ada
    setOrderData((prev) => ({ ...prev, ...data }));
    setStep((prev) => prev + 1);
  };

  const handlePrev = () => setStep((prev) => prev - 1);

  const handleConfirmOrder = async () => {
    setSubmitting(true);
    try {
      const loc = orderData.location || {};
      
      // --- PERBAIKAN ONGKIR (AMBIL DARI STATE) ---
      // Menggunakan ongkir yang sudah dihitung akurat di LocationPinStep
      const finalDeliveryFee = orderData.deliveryFee ?? 0;
      const finalDistance = orderData.distance ?? 0;

      const payload = {
        customer_name: orderData.customerName || user?.name,
        phone: loc.phone || user?.phone,
        service: orderData.service?.name,
        service_id: orderData.service?.id,
        weight: 0,
        
        // Kirim ongkir yang BENAR ke backend
        total_amount: finalDeliveryFee, // Tagihan awal hanyalah ongkir
        delivery_fee: finalDeliveryFee,
        distance: parseFloat(finalDistance),

        address: loc.detailAddress,
        slot_id: orderData.timeSlot?.slot_id,
        pickup_date: orderData.timeSlot?.tanggal_penjemputan,
        location_lat: loc.latitude || null,
        location_lng: loc.longitude || null,
        notes: orderData.notes || "-",
      };

      const res = await api.post("/customer/orders", payload);

      if (res.data.success || res.data.data) {
        onOrderCreated();
        onClose();
      } else {
        throw new Error(res.data.message || "Gagal membuat pesanan.");
      }
    } catch (error) {
      alert(`Gagal membuat pesanan: ${error.response?.data?.message || error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  if (isLoadingData || hasDataError) {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
        <div className="bg-white rounded-xl p-6 text-center max-w-xs w-full shadow-2xl">
          {isLoadingData ? (
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-gray-600 font-medium text-sm">Memuat data...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <i className="fas fa-wifi text-red-500 text-2xl mb-2"></i>
              <p className="text-gray-800 font-bold mb-1">Gagal Memuat</p>
              <button onClick={onClose} className="text-blue-600 text-sm font-medium mt-2 hover:underline">
                Tutup
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const renderStep = () => {
    switch (step) {
      case 1:
        return <ServiceSelectionStep orderData={orderData} services={services} onNext={handleNext} />;
      case 2:
        return <LocationPinStep orderData={orderData} onNext={handleNext} onPrev={handlePrev} userProfile={user} />;
      case 3:
        return <TimeSlotStep orderData={orderData} timeSlots={timeSlots} onNext={handleNext} onPrev={handlePrev} />;
      case 4:
        return <OrderConfirmationStep orderData={orderData} onConfirmOrder={handleConfirmOrder} onPrev={handlePrev} isSubmitting={isSubmitting} />;
      default:
        return null;
    }
  };

  const progressPercentage = (step / totalSteps) * 100;

  return (
    <div className="fixed inset-0 bg-gray-900/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-xl w-full max-w-lg shadow-2xl flex flex-col h-auto max-h-[90vh] overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center bg-white z-10">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{stepTitles[step - 1]}</h2>
            <p className="text-xs text-gray-400 font-medium">
              Langkah {step} dari {totalSteps}
            </p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center bg-gray-50 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
            <i className="fas fa-times text-sm"></i>
          </button>
        </div>

        <div className="w-full h-1 bg-gray-100">
          <div className="h-full bg-blue-600 transition-all duration-300 ease-in-out" style={{ width: `${progressPercentage}%` }}></div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white p-5">{renderStep()}</div>
      </div>
    </div>
  );
}