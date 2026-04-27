import React, { useState, useEffect } from "react";
import api from "../../../../utils/api";
import { Save, Loader2 } from "lucide-react";

// --- IMPORT KOMPONEN ---
import StoreIdentitySection from "./StoreIdentitySection";
import QrisSection from "./QrisSection";

const ProfileSection = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // --- STATE DATA ---
  const [formData, setFormData] = useState({
    store_name: "",
    store_phone: "",
    store_address: "",
    store_description: "",
    payment_bank_name: "",
    payment_account_number: "",
    payment_account_holder: "",
  });

  const [qrisPreview, setQrisPreview] = useState(null);
  const [qrisFile, setQrisFile] = useState(null);

  // --- FETCH DATA ---
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get("/admin/settings/profile");
        if (res.data.success) {
          const data = res.data.data;

          // Ambil hanya data yang dibutuhkan, abaikan schedule
          const { store_operational_schedule, free_delivery_max_distance, delivery_rate_per_km, ...cleanData } = data;

          setFormData((prev) => ({ ...prev, ...cleanData }));

          if (data.qris_image_url) {
            setQrisPreview(data.qris_image_url);
          }
        }
      } catch (error) {
        console.error("Gagal load data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  // --- HANDLERS ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setQrisFile(file);
      setQrisPreview(URL.createObjectURL(file));
    }
  };

  const handleClearQris = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setQrisPreview(null);
    setQrisFile(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const dataToSend = new FormData();

      Object.keys(formData).forEach((key) => {
        dataToSend.append(key, formData[key] || "");
      });

      if (qrisFile) {
        dataToSend.append("qris_image", qrisFile);
      }

      await api.post("/admin/settings/profile", dataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Profil Toko Berhasil Disimpan!");
    } catch (error) {
      console.error("Save error:", error);
      alert("Gagal menyimpan perubahan.");
    } finally {
      setIsSaving(false);
    }
  };

  // --- LOADING STATE ---
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  // --- RENDER UTAMA ---
  return (
    <div className="max-w-7xl mx-auto pb-20 p-4 space-y-6 bg-slate-50/50 min-h-screen">
      <div className="sticky top-0 z-10 flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/95 backdrop-blur-sm p-4 rounded-xl border border-blue-100 shadow-md">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Profil Toko</h1>
          <p className="text-slate-500 text-sm hidden sm:block">Kelola identitas toko dan metode pembayaran.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full sm:w-auto flex justify-center items-center px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 transition shadow-md font-medium text-sm disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Simpan Perubahan
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* KOLOM KIRI (Identitas Toko) */}
        <div className="xl:col-span-2 space-y-6">
          <StoreIdentitySection formData={formData} onChange={handleChange} />
        </div>

        {/* KOLOM KANAN (Pembayaran/QRIS) */}
        <div className="xl:col-span-1 space-y-6">
          <QrisSection formData={formData} onChange={handleChange} onFileChange={handleFileChange} qrisPreview={qrisPreview} onClearQris={handleClearQris} />
        </div>
      </div>
    </div>
  );
};

export default ProfileSection;
