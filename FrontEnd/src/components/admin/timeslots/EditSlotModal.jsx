import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

function EditSlotModal({ isOpen, onClose, slot, onUpdate, date }) {
  const [timeStart, setTimeStart] = useState("08:00");
  const [timeEnd, setTimeEnd] = useState("10:00");
  const [capacity, setCapacity] = useState(10);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (slot) {
      setTimeStart(slot.start_time || "08:00");
      setTimeEnd(slot.end_time || "10:00");
      setCapacity(slot.capacity ?? 3);
      setIsActive(Boolean(slot.is_available));
    }
  }, [slot]);

  if (!isOpen || !slot) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      slot_date: date,
      start_time: timeStart.substring(0, 5),
      end_time: timeEnd.substring(0, 5),
      capacity: Number(capacity),
      is_available: Boolean(isActive),
    };
    onUpdate(slot.id, payload);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 shadow-2xl w-full max-w-md mx-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal: {date}</label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Waktu Mulai</label>
              <input type="time" value={timeStart} onChange={(e) => setTimeStart(e.target.value)} className="w-full px-3 py-2 border rounded-md" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Waktu Selesai</label>
              <input type="time" value={timeEnd} onChange={(e) => setTimeEnd(e.target.value)} className="w-full px-3 py-2 border rounded-md" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Kapasitas</label>
            <input type="number" min="1" max="999" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="w-full px-3 py-2 border rounded-md" required />
          </div>
          <div className="flex items-center space-x-2">
            <input id="active" type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            <label htmlFor="active" className="text-sm text-gray-700">
              Aktif
            </label>
          </div>
          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 bg-gray-200 py-2 rounded-lg hover:bg-gray-300">
              Batal
            </button>
            <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700">
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

EditSlotModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  slot: PropTypes.object,
  onUpdate: PropTypes.func.isRequired,
  date: PropTypes.string.isRequired,
};

export default EditSlotModal;
