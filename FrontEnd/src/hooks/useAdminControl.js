import { useState, useCallback, useEffect } from "react";
import api from "../utils/api";

export const useAdminControl = () => {
  const [stats, setStats] = useState({});
  const [monthlyRecap, setMonthlyRecap] = useState({});

  const [orders, setOrders] = useState([]);
  const [paginationMeta, setPaginationMeta] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isVerificationModalOpen, setVerificationModalOpen] = useState(false);
  const [isBillingModalOpen, setBillingModalOpen] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get("/admin/dashboard/stats");
      if (res.data && res.data.success) {
        setStats(res.data.data.stats || {});
        setMonthlyRecap(res.data.data.monthly_recap || {});
      }
    } catch (err) {
      console.error("Gagal memuat statistik:", err);
      setError("Gagal memuat statistik dashboard.");
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        limit: itemsPerPage,
        page: currentPage,
        status: statusFilter,
        search: searchQuery,
      };

      const res = await api.get("/admin/orders", { params });

      if (res.data && res.data.success) {
        setOrders(res.data.data || []);
        setPaginationMeta(res.data.meta || {});
      } else {
        throw new Error(res.data?.message || "Gagal memuat data pesanan.");
      }
    } catch (err) {
      console.error("Gagal memuat pesanan:", err);
      setError(err.response?.data?.message || err.message || "Terjadi kesalahan saat memuat data.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, statusFilter, searchQuery]);

  useEffect(() => {
    fetchStats();
    fetchOrders();
  }, [fetchStats, fetchOrders]);

  const handleAdvanceStatus = async (orderId) => {
    const originalOrders = [...orders];
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, advancing: true } : o)));
    try {
      const currentOrder = orders.find((o) => o.id === orderId);
      let endpoint = "";

      if (currentOrder.status === "awaiting_payment") {
        endpoint = `/admin/orders/${orderId}/verify-payment`;
      } else if (currentOrder.status === "processing") {
        endpoint = `/admin/orders/${orderId}/advance`;
      } else {
        throw new Error("Aksi tidak valid untuk status pesanan ini.");
      }

      const res = await api.patch(endpoint);
      if (res.data && res.data.success) {
        setVerificationModalOpen(false);
        fetchOrders();
        fetchStats();
      } else {
        throw new Error(res.data?.message || "Gagal memperbarui status");
      }
    } catch (err) {
      setError(`Gagal: ${err.response?.data?.message || err.message || "Terjadi kesalahan koneksi."}`);
      setOrders(originalOrders);
    }
  };

  const openVerificationModal = (order) => {
    setSelectedOrder(order);
    setVerificationModalOpen(true);
  };
  const closeVerificationModal = () => setVerificationModalOpen(false);

  const openBillingModal = (order) => {
    setSelectedOrder(order);
    setBillingModalOpen(true);
  };
  const closeBillingModal = () => setBillingModalOpen(false);

  const handlePageChange = (page) => setCurrentPage(page);
  const handleItemsPerPageChange = (limit) => {
    setItemsPerPage(limit);
    setCurrentPage(1);
  };
  const handleStatusFilterChange = (status) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };
  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  return {
    stats,
    monthlyRecap,
    orders,
    paginationMeta,
    loading,
    error,
    fetchOrders,
    handleAdvanceStatus,
    selectedOrder,
    isVerificationModalOpen,
    openVerificationModal,
    closeVerificationModal,
    isBillingModalOpen,
    openBillingModal,
    closeBillingModal,
    currentPage,
    itemsPerPage,
    statusFilter,
    searchQuery,
    handlePageChange,
    handleItemsPerPageChange,
    handleStatusFilterChange,
    handleSearch,
  };
};
