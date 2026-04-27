import React, { useState, useEffect } from "react";
import api from "../../../utils/api";
import BillingFormModal from "../../../components/driver/BillingFormModal";
import CompleteOrderModal from "./CompleteOrderModal";
import PropTypes from "prop-types";
import { X, Navigation, Phone, CheckCircle, Scale, MapPin, User, ClipboardList, Package } from "lucide-react";

export default function TaskDetailScreen({ order, myId, onClose, onRefresh }) {
  const [loading, setLoading] = useState(false);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [showEvidenceModal, setShowEvidenceModal] = useState(false);
  const [evidenceType, setEvidenceType] = useState("delivery");

  useEffect(() => {
    setLoading(false);
  }, [order]);

  if (!order) return null;

  const { id, invoice_id, status, location_lat, location_lng, address, customer_name, phone, service } = order;
  const isMyTask = order.driver_id === myId;
  
  // Pastikan koordinat valid (bukan null, bukan 0, bukan undefined)
  const hasCoordinates = location_lat && location_lng && parseFloat(location_lat) !== 0;
  
  const displayId = invoice_id || `INV-${String(id).padStart(5, "0")}`;

  const formatPhone = (p) => {
    if (!p) return "";
    let clean = p.replace(/\D/g, "");
    if (clean.startsWith("0")) clean = "62" + clean.slice(1);
    return clean;
  };

  // --- FUNGSI RUTE YANG SUDAH DIPERBAIKI ---
  const handleMapOrShareloc = () => {
    if (hasCoordinates) {
      // Gunakan Universal Cross-Platform URL Google Maps
      // Ini akan langsung membuka mode Driving dari Lokasi Saya ke Tujuan
      const url = `https://www.google.com/maps/dir/?api=1&destination=${location_lat},${location_lng}&travelmode=driving`;
      window.open(url, "_blank");
    } else {
      // Fallback: Jika koordinat error, coba cari berdasarkan teks alamat
      if (address) {
         const encodedAddress = encodeURIComponent(address);
         const url = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}&travelmode=driving`;
         window.open(url, "_blank");
      } else {
         // Jika alamat juga kosong, minta shareloc via WA
         const waText = `Halo Kak ${customer_name}, saya driver Milano Laundry. Mohon share lokasi (Shareloc) untuk pesanan ${displayId}. Terima kasih.`;
         window.open(`https://wa.me/${formatPhone(phone)}?text=${encodeURIComponent(waText)}`, "_blank");
      }
    }
  };

  const openWhatsAppContact = () => {
    const waText = `Halo Kak ${customer_name}, saya driver dari Milano Laundry. Saat ini saya sedang dalam perjalanan menuju lokasi Kakak terkait pesanan ${displayId}. Mohon ditunggu ya. Terima kasih.`;
    window.open(`https://wa.me/${formatPhone(phone)}?text=${encodeURIComponent(waText)}`, "_blank");
  };

  const handleFinishPickup = async () => {
    setLoading(true);
    try {
      await api.post(`/driver/pesanan/${id}/picked-up`);
      if (onRefresh) onRefresh();
      onClose();
    } catch (err) {
      console.error(err);
      alert("Gagal update status penjemputan.");
      setLoading(false);
    }
  };

  const handleOpenPickupModal = () => {
    setEvidenceType("pickup"); 
    setShowEvidenceModal(true);
  };

  const handleOpenDeliveryModal = () => {
    setEvidenceType("delivery");
    setShowEvidenceModal(true);
  };

  const getStatusLabel = (s) => {
    switch (s) {
      case "confirmed": return "DRIVER OTW";
      case "on_pickup": return "DI JEMPUT";
      case "picked_up": return "SIAP TIMBANG";
      case "ready_delivery": return "SIAP ANTAR";
      default: return s.replace("_", " ").toUpperCase();
    }
  };

  let modalTitle = "Detail Pesanan";
  let primaryAction = null;

  const actionButtonClass = "w-full py-3.5 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 rounded-md";

  if (status === "confirmed" || status === "on_pickup") {
    modalTitle = "Proses Penjemputan";
    primaryAction = (
      <button 
        onClick={handleOpenPickupModal} 
        disabled={loading} 
        className={`${actionButtonClass} bg-blue-700 hover:bg-blue-800 disabled:opacity-50`}
      >
        <CheckCircle className="w-5 h-5" /> Selesai Penjemputan
      </button>
    );
  } else if (status === "picked_up") {
    modalTitle = "Siap Timbang";
    primaryAction = (
      <button 
        onClick={() => setShowWeightModal(true)} 
        className={`${actionButtonClass} bg-indigo-600 hover:bg-indigo-700`}
      >
        <Scale className="w-5 h-5" /> PROSES TIMBANGAN & TAGIH
      </button>
    );
  } else if (status === "ready_delivery" || status === "delivering") {
    modalTitle = "Proses Pengantaran";
    primaryAction = (
      <button 
        onClick={handleOpenDeliveryModal} 
        className={`${actionButtonClass} bg-emerald-600 hover:bg-emerald-700`}
      >
        <CheckCircle className="w-5 h-5" /> SELESAI PENGANTARAN (FOTO)
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-lg w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        
        <div className="bg-white border-b border-gray-200 px-5 py-4 flex justify-between items-center flex-shrink-0 z-10">
          <div className="flex flex-col">
            <h2 className="text-lg font-bold text-gray-800 flex items-center tracking-tight">
              <ClipboardList className="w-5 h-5 mr-2 text-blue-700" /> 
              {modalTitle.toUpperCase()}
            </h2>
            <div className="flex items-center gap-2 mt-1 ml-7">
              <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-0.5 rounded-sm border border-gray-200">{displayId}</span>
              <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-sm border border-blue-100">{getStatusLabel(status)}</span>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-800 hover:bg-gray-100 p-2 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto custom-scrollbar space-y-4 bg-gray-50 flex-1">
          
          <div className="bg-white p-4 rounded-md border border-gray-200 shadow-sm space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <div className="w-8 h-8 rounded-md bg-blue-50 flex items-center justify-center text-blue-600"><User className="w-4 h-4" /></div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pelanggan</p>
                <p className="text-sm font-bold text-gray-800">{customer_name}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-orange-50 flex items-center justify-center text-orange-600 mt-1 shrink-0"><MapPin className="w-4 h-4" /></div>
              <div className="flex-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Lokasi</p>
                <p className="text-sm text-gray-700 leading-snug font-medium">{address || "Alamat tidak tersedia"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <div className="w-8 h-8 rounded-md bg-green-50 flex items-center justify-center text-green-600"><Phone className="w-4 h-4" /></div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Kontak</p>
                <p className="text-sm font-bold text-gray-800 font-mono">{phone}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-md border border-gray-200 shadow-sm flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-indigo-50 flex items-center justify-center text-indigo-600"><Package className="w-4 h-4" /></div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Layanan</p>
                <p className="text-sm font-bold text-indigo-700">{service || "-"}</p>
              </div>
            </div>
          </div>

          {isMyTask && (status === "confirmed" || status === "on_pickup" || status === "ready_delivery" || status === "delivering") && (
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={handleMapOrShareloc} 
                className={`flex items-center justify-center py-3 border font-bold text-xs rounded-md shadow-sm transition-all ${
                  hasCoordinates 
                    ? "bg-white border-gray-300 text-gray-700 hover:bg-gray-50" 
                    : "bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100"
                }`}
              >
                {hasCoordinates ? (
                  <>
                    <Navigation className="w-4 h-4 mr-2" /> RUTE MAPS
                  </>
                ) : (
                  <>
                    <MapPin className="w-4 h-4 mr-2" /> MINTA SHARELOC
                  </>
                )}
              </button>
              <button 
                onClick={openWhatsAppContact} 
                className="flex items-center justify-center py-3 bg-green-50 border border-green-200 text-green-700 font-bold text-xs rounded-md shadow-sm hover:bg-green-100 hover:border-green-300 transition-all"
              >
                <Phone className="w-4 h-4 mr-2" /> WHATSAPP
              </button>
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-gray-200 shadow-sm z-10">
          {primaryAction}
        </div>
      </div>

      <div onClick={(e) => e.stopPropagation()}>
        <BillingFormModal
          isOpen={showWeightModal}
          onClose={() => setShowWeightModal(false)}
          order={order}
          onSuccess={() => { setShowWeightModal(false); if (onRefresh) onRefresh(); onClose(); }}
        />
        
        <CompleteOrderModal
          isOpen={showEvidenceModal}
          onClose={() => setShowEvidenceModal(false)}
          orderId={id}
          actionType={evidenceType}
          onSuccess={() => {
             setShowEvidenceModal(false);
             if (onRefresh) onRefresh();
             onClose();
          }}
        />
      </div>
    </div>
  );
}

TaskDetailScreen.propTypes = {
  order: PropTypes.object,
  myId: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
  onRefresh: PropTypes.func,
};