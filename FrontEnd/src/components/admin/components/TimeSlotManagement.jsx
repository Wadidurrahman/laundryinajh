import React, { useState, useEffect, useCallback } from "react";
import api from "../../../utils/api";
import { Plus, Trash2, Clock, Users, Loader2, Edit, X, Settings, CalendarCheck, Save } from "lucide-react";

const DAYS_OF_WEEK_ID = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

const EditMasterSlotModal = ({ isOpen, onClose, slot, onSave }) => {
  const [formData, setFormData] = useState(slot || {});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setFormData(slot || {});
  }, [slot]);

  if (!isOpen || !slot) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const slotsArray = [
        {
          id: formData.id,
          day_of_week: formData.day_of_week,
          session_name: formData.session_name,
          start_time: formData.start_time,
          end_time: formData.end_time,
          quota: parseInt(formData.quota),
          is_active: formData.is_active,
        },
      ];

      // PERBAIKAN 1: Ganti api.put menjadi api.post
      await api.post(`/admin/slots`, { slots: slotsArray });
      
      alert(`Konfigurasi slot ${formData.day_of_week} - ${formData.session_name} berhasil diubah!`);
      onSave();
      onClose();
    } catch (error) {
      alert(`Gagal menyimpan perubahan: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md shadow-2xl">
        <div className="px-5 py-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-900">
            Edit Slot: {formData.day_of_week} ({formData.session_name})
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center bg-gray-50 rounded-full text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Waktu Mulai</label>
            <input type="time" required value={formData.start_time?.substring(0, 5) || ""} onChange={(e) => setFormData({ ...formData, start_time: e.target.value + ":00" })} className="mt-1 block w-full p-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Waktu Selesai</label>
            <input type="time" required value={formData.end_time?.substring(0, 5) || ""} onChange={(e) => setFormData({ ...formData, end_time: e.target.value + ":00" })} className="mt-1 block w-full p-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Kuota Baku (Order)</label>
            <input type="number" min="1" required value={formData.quota || 1} onChange={(e) => setFormData({ ...formData, quota: e.target.value })} className="mt-1 block w-full p-2 border rounded-lg text-sm" />
          </div>
          <div className="flex items-center">
            <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" id="editActive" />
            <label htmlFor="editActive" className="ml-2 text-sm text-gray-700">
              Aktifkan Sesi Ini
            </label>
          </div>

          <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-2 disabled:bg-gray-400">
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Simpan Perubahan"}
          </button>
        </form>
      </div>
    </div>
  );
};

const TimeSlotManagement = () => {
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const templatesRes = await api.get("/admin/slots");
      setTemplates(templatesRes.data.data || []);
    } catch (error) {
      console.error("Gagal memuat data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleEditSlot = (slot) => {
    setEditingSlot(slot);
    setIsEditModalOpen(true);
  };

  const handleQuickToggle = async (slot) => {
    try {
      const slotsArray = [
        {
          id: slot.id,
          day_of_week: slot.day_of_week,
          session_name: slot.session_name,
          start_time: slot.start_time,
          end_time: slot.end_time,
          quota: slot.quota,
          is_active: !slot.is_active,
        },
      ];

      // PERBAIKAN 2: Ganti api.put menjadi api.post
      await api.post(`/admin/slots`, { slots: slotsArray });
      
      fetchData();
    } catch (error) {
      alert(`Gagal mengubah status: ${error.response?.data?.message || error.message}`);
    }
  };
  
  const renderDailyMatrix = () => {
    if (templates.length === 0) {
      return <p className="text-center text-slate-400 py-6 border rounded-lg bg-white">Belum ada Sesi Slot di Database. Jalankan SQL INSERT untuk mengisi sesi baku 7 hari.</p>;
    }

    const groupedSlots = templates.reduce((acc, slot) => {
      (acc[slot.day_of_week] = acc[slot.day_of_week] || []).push(slot);
      return acc;
    }, {});

    return (
      <div className="overflow-x-auto bg-white rounded-lg shadow-sm border">
        <table className="min-w-full divide-y divide-gray-400">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6">HARI</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">SESI</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">WAKTU</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">KUOTA</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">AKSI</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-300">
            {DAYS_OF_WEEK_ID.map((dayID, dayIndex) => {
              const dayNameEN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][dayIndex];
              const slots = groupedSlots[dayNameEN] || [];

              return slots.map((slot, slotIndex) => (
                <tr key={slot.id} className="hover:bg-blue-50/50">
                  {slotIndex === 0 && (
                    <td rowSpan={slots.length} className="px-4 py-4 whitespace-nowrap text-sm font-bold text-blue-800 bg-gray-50/50 border-r border-gray-200">
                      {dayID}
                    </td>
                  )}
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{slot.session_name}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {slot.start_time.substring(0, 5)} - {slot.end_time.substring(0, 5)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center font-medium text-gray-700">{slot.quota}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-2">
                    <button
                      onClick={() => handleQuickToggle(slot)}
                      className={`px-3 py-1 text-xs rounded-full font-semibold transition ${slot.is_active ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-gray-200 text-gray-600 hover:bg-gray-400"}`}
                    >
                      {slot.is_active ? "AKTIF" : "NON-AKTIF"}
                    </button>
                    <button onClick={() => handleEditSlot(slot)} className="text-blue-500 hover:text-blue-700 p-1 rounded">
                      <Edit className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ));
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <EditMasterSlotModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} slot={editingSlot} onSave={fetchData} />
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-blue-600 w-8 h-8" />
        </div>
      ) : (
        <div className="bg-white p-6 rounded-xl shadow-2xl border border-gray-100">
          <div className="flex justify-between items-center mb-4 pb-3 border-b">
            <h3 className="font-bold text-xl text-blue-800 flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-600" /> Pengaturan Penjadwalan Kuota Harian (Slot)
            </h3>
          </div>
          {renderDailyMatrix()}
        </div>
      )}
    </div>
  );
};

export default TimeSlotManagement;