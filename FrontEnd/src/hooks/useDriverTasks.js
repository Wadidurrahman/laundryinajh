import { useState, useCallback, useEffect } from "react";
// Pastikan path untuk api/driverApi ini benar (misal: driverApi.js)
// import { fetchPendingOrders, fetchNewPickups, fetchMyTasks, confirmOrder, acceptTask, submitWeightAndBill, completeDelivery } from "../api/driverApi";

export const useDriverTasks = () => {
  const [pendingOrders, setPendingOrders] = useState([]);
  const [newPickups, setNewPickups] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAllTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Asumsi driverApi sudah diimpor
      // const [pendingRes, newRes, myRes] = await Promise.all([fetchPendingOrders(), fetchNewPickups(), fetchMyTasks()]);

      // setPendingOrders(pendingRes.data || []);
      // setNewPickups(newRes.data || []);
      // setMyTasks(myRes.data || []);

      // Placeholder jika API tidak tersedia:
      setPendingOrders([]);
      setNewPickups([]);
      setMyTasks([]);
    } catch (err) {
      console.error("Gagal memuat semua tugas driver:", err);
      setError(err.response?.data?.message || err.message || "Terjadi kesalahan saat memuat data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllTasks();
  }, [fetchAllTasks]);

  const updateOrderAfterAction = useCallback((orderId, newData, sourceList) => {
    return sourceList.filter((o) => o.id !== orderId);
  }, []);

  const handleConfirmOrder = async (orderId) => {
    setPendingOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, advancing: true } : o)));
    try {
      // await confirmOrder(orderId);
      setPendingOrders((prev) => updateOrderAfterAction(orderId, null, prev));
      fetchAllTasks();
    } catch (err) {
      console.error("Gagal konfirmasi pesanan:", err);
      setError(err.response?.data?.message || err.message || "Gagal konfirmasi.");
      setPendingOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, advancing: false } : o)));
    }
  };

  const handleAcceptPickup = async (orderId) => {
    setNewPickups((prev) => prev.map((o) => (o.id === orderId ? { ...o, advancing: true } : o)));
    try {
      // await acceptTask(orderId);
      setNewPickups((prev) => updateOrderAfterAction(orderId, null, prev));
      fetchAllTasks();
    } catch (err) {
      console.error("Gagal terima penjemputan:", err);
      setError(err.response?.data?.message || err.message || "Gagal menerima tugas.");
      setNewPickups((prev) => prev.map((o) => (o.id === orderId ? { ...o, advancing: false } : o)));
    }
  };

  const handleTaskAction = async (orderId, endpoint, data) => {
    setMyTasks((prev) => prev.map((o) => (o.id === orderId ? { ...o, advancing: true } : o)));
    try {
      let res = { success: false, message: "Aksi tidak terimplementasi" };
      // if (endpoint === "timbang") {
      //     res = await submitWeightAndBill(orderId, data);
      // } else if (endpoint === "selesai") {
      //     res = await completeDelivery(orderId);
      // }

      setMyTasks((prev) => updateOrderAfterAction(orderId, res.data, prev));
      fetchAllTasks();
      return { success: true, message: res.message };
    } catch (err) {
      console.error("Gagal aksi tugas:", err);
      setError(err.response?.data?.message || err.message || "Gagal memproses aksi tugas.");
      setMyTasks((prev) => prev.map((o) => (o.id === orderId ? { ...o, advancing: false } : o)));
      return { success: false, message: err.response?.data?.message || err.message || "Gagal memproses." };
    }
  };

  return {
    pendingOrders,
    newPickups,
    myTasks,
    loading,
    error,
    setError,
    fetchAllTasks,
    handleConfirmOrder,
    handleAcceptPickup,
    handleTaskAction,
  };
};
