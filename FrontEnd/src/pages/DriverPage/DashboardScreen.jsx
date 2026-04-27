import React, { useState, useEffect, useMemo, useCallback } from "react";
import api from "../../utils/api";
import DriverOrderCard from "../../components/driver/components/DriverOrderCard";
import TaskDetailModal from "../../components/driver/components/TaskDetailScreen";
import BillingFormModal from "../../components/driver/BillingFormModal";
import { Truck, ClipboardList, Layers } from "lucide-react";

// Definisi status pengantaran di luar useMemo agar bisa diakses di JSX
const deliveryStatuses = ["ready_delivery", "delivering"];

export default function DashboardScreen({ user }) {
  const [allTasks, setAllTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskForBilling, setTaskForBilling] = useState(null);
  const [filter, setFilter] = useState("all");

  const myDriverId = user?.id;

  const loadData = useCallback(async () => {
    try {
      const [pendingRes, myTaskRes] = await Promise.all([api.get("/driver/pesanan/pending").catch(() => ({ data: [] })), api.get("/driver/pesanan/tugassaya").catch(() => ({ data: [] }))]);

      const pendingData = Array.isArray(pendingRes.data.data) ? pendingRes.data.data : Array.isArray(pendingRes.data) ? pendingRes.data : [];
      const myTaskData = Array.isArray(myTaskRes.data.data) ? myTaskRes.data.data : Array.isArray(myTaskRes.data) ? myTaskRes.data : [];

      const combined = [...pendingData, ...myTaskData];
      const unique = Array.from(new Map(combined.map((item) => [item.id, item])).values());

      setAllTasks(unique);
    } catch (err) {
      console.error("Failed to load driver tasks:", err);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [loadData]);

  // --- MODIFIKASI: MENGHAPUS WINDOW.CONFIRM ---
  const handleConfirm = async (order) => {
    // Baris window.confirm dihapus agar langsung eksekusi (One Click)
    try {
      await api.post(`/driver/pesanan/${order.id}/confirm`);
      loadData(); // Refresh data otomatis setelah sukses
    } catch (error) {
      // Alert error tetap dipertahankan untuk info jika gagal
      alert("Gagal mengambil tugas. Silakan coba lagi.");
    }
  };
  // --------------------------------------------

  const { displayedTasks, processCount, deliveryCount } = useMemo(() => {
    const deliveryCount = allTasks.filter((t) => deliveryStatuses.includes(t.status)).length;
    const processCount = allTasks.length - deliveryCount;

    const filtered = allTasks.filter((t) => {
      const isDeliveryTask = deliveryStatuses.includes(t.status);

      if (filter === "delivery") {
        return isDeliveryTask;
      } else {
        return !isDeliveryTask;
      }
    });

    return { displayedTasks: filtered, processCount, deliveryCount };
  }, [allTasks, filter]);

  return (
    <div className="w-full h-screen bg-gray-50 flex flex-col font-sans">
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10 px-6 py-4 flex-shrink-0 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-extrabold text-gray-800 tracking-tight">Tugas Driver</h2>
          </div>

          <div className="flex gap-2">
            {/* BUTTON PROSES - UI Professional */}
            <button
              onClick={() => setFilter("all")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold uppercase tracking-wide transition-all border shadow-sm
                ${filter === "all" ? "bg-blue-700 text-white border-blue-700" : "bg-white text-slate-700 border-slate-300 hover:border-blue-500 hover:bg-blue-50"}`}
            >
              <ClipboardList className="w-4 h-4" />
              Proses ({processCount})
            </button>

            {/* BUTTON ANTAR - UI Professional */}
            <button
              onClick={() => setFilter("delivery")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold uppercase tracking-wide transition-all border shadow-sm
                ${filter === "delivery" ? "bg-blue-700 text-white border-blue-700" : "bg-white text-slate-700 border-slate-300 hover:border-blue-500 hover:bg-blue-50"}`}
            >
              <Truck className="w-4 h-4" />
              Antar ({deliveryCount}){/* Notifikasi pesanan siap antar */}
              {allTasks.some((t) => t.status === "ready_delivery") && <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse ml-1"></span>}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {displayedTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 border border-dashed border-slate-300 rounded-lg bg-slate-100/70 shadow-inner">
            <Layers className="w-10 h-10 text-slate-400 mb-2" />
            <p className="text-slate-600 font-bold text-base uppercase tracking-wide">Tidak Ada Tugas Aktif</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {displayedTasks.map((order) => (
              <DriverOrderCard key={order.id} order={order} onConfirm={handleConfirm} onViewDetail={setSelectedTask} onOpenBilling={setTaskForBilling} />
            ))}
          </div>
        )}
      </div>

      {selectedTask && <TaskDetailModal order={selectedTask} myId={myDriverId} onClose={() => setSelectedTask(null)} onRefresh={loadData} />}

      {taskForBilling && (
        <BillingFormModal
          isOpen={!!taskForBilling}
          order={taskForBilling}
          onClose={() => setTaskForBilling(null)}
          onSuccess={() => {
            setTaskForBilling(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}
