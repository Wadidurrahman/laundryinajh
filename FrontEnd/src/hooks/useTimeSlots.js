import { useState, useEffect, useCallback } from "react";
import api from "../utils/api";

const isTimeOverlapping = (newStart, newEnd, existingStart, existingEnd) => {
  return newStart < existingEnd && newEnd > existingStart;
};

export const useTimeSlots = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [slots, setSlots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, title: "", message: "", type: "info" });
  const [showAddSlotModal, setShowAddSlotModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slotToDelete, setSlotToDelete] = useState(null);

  const closeModal = () => setModal({ open: false, title: "", message: "", type: "info" });

  const fetchSlots = useCallback(async (date) => {
    setIsLoading(true);
    try {
      const res = await api.get(`/admin/timeslots/${date}`);
      const data = res.data?.data ?? res.data;
      setSlots(Array.isArray(data) ? data : []);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Gagal koneksi ke server.";
      setModal({ open: true, title: "Gagal Memuat Data", message: msg, type: "error" });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSlots(selectedDate);
  }, [selectedDate, fetchSlots]);

  const handleToggleSlotStatus = async (slotToToggle, newIsAvailable) => {
    const payload = {
      slot_date: selectedDate,
      start_time: slotToToggle.start_time.substring(0, 5),
      end_time: slotToToggle.end_time.substring(0, 5),
      capacity: slotToToggle.capacity,
      is_available: newIsAvailable,
    };

    try {
      await api.put(`/admin/timeslots/${slotToToggle.id}`, payload);
      fetchSlots(selectedDate);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Terjadi kesalahan server.";
      setModal({ open: true, title: "Gagal Update Status", message: msg, type: "error" });
      fetchSlots(selectedDate);
    }
  };

  const handleAddNewSlot = async (payload) => {
    for (const slot of slots) {
      if (isTimeOverlapping(payload.start_time, payload.end_time, slot.start_time, slot.end_time)) {
        setModal({
          open: true,
          title: "Gagal Menambah Slot",
          message: `Waktu slot baru (${payload.start_time} - ${payload.end_time}) tumpang tindih dengan slot yang sudah ada (${slot.start_time} - ${slot.end_time}).`,
          type: "error",
        });
        return;
      }
    }

    try {
      await api.post("/admin/timeslots", payload);
      setShowAddSlotModal(false);
      fetchSlots(selectedDate);
      setModal({ open: true, title: "Berhasil", message: "Slot berhasil ditambahkan.", type: "success" });
    } catch (err) {
      const serverMsg = err.response?.data;
      let message = err.message || "Terjadi kesalahan server.";
      if (serverMsg) {
        if (serverMsg.message) message = serverMsg.message;
        if (serverMsg.errors) message = Object.values(serverMsg.errors).flat().join("\n");
      }
      setModal({ open: true, title: "Gagal Menambah Slot", message: message, type: "error" });
    }
  };

  const handleEditSlot = async (id, payload) => {
    for (const slot of slots) {
      if (slot.id === id) continue;

      if (isTimeOverlapping(payload.start_time, payload.end_time, slot.start_time, slot.end_time)) {
        setModal({
          open: true,
          title: "Gagal Update Slot",
          message: `Waktu slot (${payload.start_time} - ${payload.end_time}) tumpang tindih dengan slot lain (${slot.start_time} - ${slot.end_time}).`,
          type: "error",
        });
        return;
      }
    }

    try {
      await api.put(`/admin/timeslots/${id}`, payload);
      setShowEditModal(false);
      fetchSlots(selectedDate);
      setModal({ open: true, title: "Berhasil", message: "Slot berhasil diperbarui.", type: "success" });
    } catch (err) {
      const serverMsg = err.response?.data;
      let message = err.message || "Terjadi kesalahan server.";
      if (serverMsg) {
        if (serverMsg.message) message = serverMsg.message;
        if (serverMsg.errors) message = Object.values(serverMsg.errors).flat().join("\n");
        if (serverMsg.error_detail) message += `\n\nDetail: ${serverMsg.error_detail}`;
      }
      setModal({ open: true, title: "Gagal Update Slot", message, type: "error" });
    }
  };

  const executeDelete = async () => {
    if (!slotToDelete) return;
    try {
      await api.delete(`/admin/timeslots/${slotToDelete.id}`);
      fetchSlots(selectedDate);
      setModal({ open: true, title: "Berhasil", message: "Slot berhasil dihapus.", type: "success" });
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Terjadi kesalahan server.";
      setModal({ open: true, title: "Gagal Hapus Slot", message: msg, type: "error" });
    } finally {
      setSlotToDelete(null);
    }
  };

  return {
    selectedDate,
    setSelectedDate,
    slots,
    isLoading,
    modal,
    closeModal,
    showAddSlotModal,
    setShowAddSlotModal,
    showEditModal,
    setShowEditModal,
    selectedSlot,
    setSelectedSlot,
    slotToDelete,
    setSlotToDelete,
    handleToggleSlotStatus,
    handleAddNewSlot,
    handleEditSlot,
    executeDelete,
  };
};
