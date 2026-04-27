import React, { useState, useRef, useEffect } from "react";
import api from "../../../utils/api"; 
import { Camera, X, CheckCircle, Package, RefreshCw, AlertCircle } from "lucide-react";

export default function CompleteOrderModal({ isOpen, onClose, orderId, actionType = "delivery", onSuccess }) {
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isSubmitting, setSubmitting] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const config = {
    pickup: {
      title: "Selesaikan Penjemputan",
      label: "Foto pesanan atau penerima pesanan secara jelas",
      endpoint: `/driver/pesanan/${orderId}/picked-up`,
      field: "pickup_proof",
      color: "bg-blue-600",
      btnColor: "bg-blue-600 hover:bg-blue-700",
      icon: <Package className="w-5 h-5" />
    },
    delivery: {
      title: "Selesaikan Pengantaran",
      label: "Foto bukti penerima (Wajib Live)",
      endpoint: `/driver/pesanan/${orderId}/selesai-antar`,
      field: "delivery_proof",
      color: "bg-emerald-600",
      btnColor: "bg-emerald-600 hover:bg-emerald-700",
      icon: <CheckCircle className="w-5 h-5" />
    }
  };

  const currentConfig = config[actionType] || config.delivery;

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setImageFile(null);
      setPreview(null);
      setIsCameraActive(false);
    } else {
      startCamera(); 
    }
  }, [isOpen]);

  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
    } catch (err) {
      console.error("Gagal akses kamera:", err);
      alert("Gagal membuka kamera. Pastikan izin kamera diberikan.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const dateStr = new Date().toLocaleString("id-ID");
      context.font = "20px Arial";
      context.fillStyle = "white";
      context.fillText(dateStr, 20, 40);

      canvas.toBlob((blob) => {
        const file = new File([blob], "evidence_live.jpg", { type: "image/jpeg" });
        setImageFile(file);
        setPreview(URL.createObjectURL(file));
        stopCamera();
      }, 'image/jpeg', 0.8);
    }
  };

  const handleRetake = () => {
    setImageFile(null);
    setPreview(null);
    startCamera();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) return alert("Wajib menyertakan foto bukti!");

    setSubmitting(true);
    const formData = new FormData();
    formData.append(currentConfig.field, imageFile);

    try {
      await api.post(currentConfig.endpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Berhasil! Bukti tersimpan.");
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      const msg = error.response?.data?.message || "Gagal upload bukti.";
      alert("Error: " + msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/95 flex items-center justify-center z-[60] p-4 backdrop-blur-sm"
      onClick={(e) => e.stopPropagation()} 
    >
      <div className="bg-white rounded-xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        <div className={`${currentConfig.color} p-4 flex justify-between items-center text-white shrink-0`}>
          <h2 className="font-bold text-lg flex items-center gap-2">
            {currentConfig.icon} {currentConfig.title}
          </h2>
          <button onClick={onClose}><X className="w-6 h-6" /></button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto flex flex-col">
          <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg mb-3 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-700 font-medium">
              Wajib mengambil foto langsung di lokasi. Foto dari galeri tidak diizinkan.
            </p>
          </div>

          <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
            {currentConfig.label}
          </label>

          <div className="relative w-full bg-black rounded-xl overflow-hidden aspect-[3/4] shadow-inner mb-4 border border-gray-200">
            {isCameraActive && !preview && (
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover"
              />
            )}

            {preview && (
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            )}

            {!isCameraActive && !preview && (
              <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                <Camera className="w-12 h-12 mb-2 animate-pulse" />
                <p className="text-xs">Menyiapkan kamera...</p>
              </div>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="mt-auto space-y-4">
            {!preview ? (
              <div className="flex justify-center pb-2">
                <button 
                  onClick={capturePhoto} 
                  disabled={!isCameraActive}
                  className="w-16 h-16 rounded-full bg-white border-4 border-blue-600 shadow-xl flex items-center justify-center hover:bg-gray-50 active:scale-90 transition-all duration-200 group"
                  aria-label="Ambil Foto"
                >
                  <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center group-hover:scale-95 transition-transform">
                     <Camera className="w-6 h-6 text-white" />
                  </div>
                </button>
              </div>
            ) : (
              <button 
                onClick={handleRetake} 
                className="w-full py-3 bg-gray-600 text-white font-medium rounded-xl shadow hover:bg-gray-700 transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-5 h-5" /> Foto ulang
              </button>
            )}

            <div className="flex gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || !imageFile}
                className={`flex-[2] py-3 text-white font-medium rounded-xl shadow-lg flex justify-center items-center gap-2 ${currentConfig.btnColor} disabled:opacity-50 disabled:shadow-none transition-colors`}
              >
                {isSubmitting ? "Mengirim..." : "Kirim bukti"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}