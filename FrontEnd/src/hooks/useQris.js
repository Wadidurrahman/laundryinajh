import { useState, useEffect, useCallback } from "react";
import api from "../utils/api";

export const useQris = () => {
  const [currentQrisUrl, setCurrentQrisUrl] = useState(null);
  const [newQrisFile, setNewQrisFile] = useState(null);
  const [newQrisPreview, setNewQrisPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get("/admin/settings/payment-info");
      if (res.data.data && res.data.data.qris_image_url) {
        const baseUrl = api.defaults.baseURL.replace("/api", "");
        setCurrentQrisUrl(`${baseUrl}/storage/${res.data.data.qris_image_url}`);
      }
    } catch (err) {
      setError("Gagal memuat QRIS saat ini.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewQrisFile(file);
      setError(null);
      setSuccess(null);
      setNewQrisPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveQris = async () => {
    if (!newQrisFile) return;

    setIsSaving(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.append("qris_image", newQrisFile);

    try {
      await api.post("/admin/settings/qris", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccess("Gambar QRIS berhasil diperbarui!");
      setNewQrisFile(null);
      setNewQrisPreview(null);
      await fetchData();
    } catch (err) {
      setError(err.message || "Gagal menyimpan QRIS.");
    } finally {
      setIsSaving(false);
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  const cancelPreview = () => {
    setNewQrisFile(null);
    setNewQrisPreview(null);
  };

  return {
    currentQrisUrl,
    newQrisPreview,
    newQrisFile,
    isLoading,
    isSaving,
    error,
    success,
    handleFileChange,
    handleSaveQris,
    cancelPreview,
  };
};
