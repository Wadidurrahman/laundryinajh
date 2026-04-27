import { useState, useEffect, useCallback } from "react";
import api from "../utils/api";

const formatNumber = (value) => {
  if (value === null || value === undefined || value === "") return "";
  return new Intl.NumberFormat("id-ID").format(Number(value));
};

const parseNumber = (value) => {
  if (typeof value !== "string") return "";
  return value.replace(/[^0-9]/g, "");
};

export const useServices = () => {
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [serviceToDelete, setServiceToDelete] = useState(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get("/admin/services");
      const cleanedServices = (res.data.data || []).map((service) => ({
        ...service,
        unit: service.unit || "kg",
        duration: service.duration || 2,
        description: service.description || "",
      }));
      setServices(cleanedServices);
      setIsDirty(false);
    } catch (err) {
      setError("Gagal memuat data layanan.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleServiceChange = (id, field, value) => {
    const processedValue = field === "price" || field === "duration" ? parseNumber(value) : value;
    setServices((current) => current.map((s) => (s.id === id ? { ...s, [field]: processedValue } : s)));
    setIsDirty(true);
    setError(null);
    setSuccess(null);
  };

  const handleAddNewService = () => {
    setServices((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        name: "",
        price: "",
        unit: "kg",
        duration: 2,
        description: "",
        is_active: true,
        isNew: true,
      },
    ]);
    setIsDirty(true);
    setError(null);
    setSuccess(null);
  };

  const handleConfirmDelete = async () => {
    if (!serviceToDelete) return;
    try {
      if (serviceToDelete.isNew) {
        setServices(services.filter((s) => s.id !== serviceToDelete.id));
      } else {
        await api.delete(`/admin/services/${serviceToDelete.id}`);
        setServices(services.filter((s) => s.id !== serviceToDelete.id));
      }
      setIsDirty(true);
    } catch (error) {
      console.error("Failed to delete service:", error);
      setError("Gagal menghapus layanan.");
    } finally {
      setServiceToDelete(null);
    }
  };

  const handleSaveServices = async () => {
    const creates = services.filter((s) => s.isNew);
    const updates = services.filter((s) => !s.isNew);

    for (const service of [...creates, ...updates]) {
      if (!service.name.trim() || service.price === "" || isNaN(service.price)) {
        setError(`Nama dan Harga untuk layanan "${service.name || "baru"}" wajib diisi.`);
        return;
      }
      if (!service.duration || isNaN(service.duration) || Number(service.duration) < 1) {
        setError(`Durasi untuk layanan "${service.name || "baru"}" minimal 1 hari.`);
        return;
      }
    }

    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const createPromises = creates.map((s) => {
        const payload = {
          name: s.name,
          price: Number(s.price),
          unit: s.unit || "kg",
          duration: Number(s.duration),
          description: s.description,
          is_active: s.is_active,
        };
        return api.post("/admin/services", payload);
      });

      const updatePromises = updates.map((s) => {
        const payload = {
          name: s.name,
          price: Number(s.price),
          unit: s.unit || "kg",
          duration: Number(s.duration),
          description: s.description,
          is_active: s.is_active,
        };
        return api.put(`/admin/services/${s.id}`, payload);
      });

      await Promise.all([...createPromises, ...updatePromises]);

      setSuccess("Perubahan layanan berhasil disimpan!");
      await fetchData();
    } catch (err) {
      console.error("Gagal menyimpan perubahan layanan:", err);
      setError(err.response?.data?.message || err.message || "Gagal menyimpan perubahan layanan.");
    } finally {
      setIsSaving(false);
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  return {
    services,
    isLoading,
    isSaving,
    isDirty,
    error,
    success,
    serviceToDelete,
    setServiceToDelete,
    handleServiceChange,
    handleAddNewService,
    handleConfirmDelete,
    handleSaveServices,
    formatNumber,
  };
};
