import React, { useState } from "react";
import PropTypes from "prop-types";

function AddSlotModal({ isOpen, onClose, onAdd, date }) {
  const [timeStart, setTimeStart] = useState("08:00");
  const [timeEnd, setTimeEnd] = useState("10:00");
  const [capacity, setCapacity] = useState(10);
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({
      slot_date: date,
      start_time: timeStart.substring(0, 5),
      end_time: timeEnd.substring(0, 5),
      capacity: Number(capacity),
      is_available: true,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 shadow-2xl w-full max-w-md mx-4">
        <h2 className="text-xl font-bold mb-4 border-b pb-2">Tambah Slot Baru</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Tanggal</label>
            <p className="font-semibold text-indigo-700">{date}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Waktu Mulai</label>
              <input type="time" value={timeStart} onChange={(e) => setTimeStart(e.target.value)} className="w-full px-3 py-2 border rounded-md" required />
            </div>
            <div>
              <label className="text-sm font-medium">Waktu Selesai</label>
              <input type="time" value={timeEnd} onChange={(e) => setTimeEnd(e.target.value)} className="w-full px-3 py-2 border rounded-md" required />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Kapasitas</label>
            <input type="number" min="1" max="999" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="w-full px-3 py-2 border rounded-md" required />
          </div>
          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 bg-gray-200 py-2 rounded-lg hover:bg-gray-300 font-semibold">
              Batal
            </button>
            <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-semibold">
              Tambah Slot
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

AddSlotModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  date: PropTypes.string.isRequired,
};

export default AddSlotModal;
