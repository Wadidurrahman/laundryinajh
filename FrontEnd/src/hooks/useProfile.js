import { useState, useEffect, useCallback } from "react";
import api from "../utils/api";

export const useProfile = () => {
  const [profile, setProfile] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get("/admin/settings/profile");
      setProfile(res.data && !Array.isArray(res.data) ? res.data : {});
      setIsDirty(false);
    } catch (err) {
      setError("Gagal memuat data profil.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
    setError(null);
    setSuccess(null);
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await api.put("/admin/settings/profile", profile);
      setSuccess("Profil berhasil disimpan!");
      setIsDirty(false);
    } catch (err) {
      setError(err.message || "Gagal menyimpan profil.");
    } finally {
      setIsSaving(false);
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  return {
    profile,
    isLoading,
    isSaving,
    isDirty,
    error,
    success,
    handleChange,
    handleSaveProfile,
  };
};
