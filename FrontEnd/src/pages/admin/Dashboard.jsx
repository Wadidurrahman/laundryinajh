import React, { useEffect, useState } from "react";
import api from "../../utils/api";

import StatsCards from "../../components/admin/orders/StatCard";
import OrdersTable from "../../components/admin/orders/OrdersTable";
import DownloadReportButton from "../../components/admin/orders/DownloadReportButton";
import ConfirmDeliveryModal from "../../components/admin/orders/ConfirmDeliveryModal";
import PaymentProofModal from "../../components/admin/orders/PaymentProofModal";
import CreateOrderModal from "../../components/admin/orders/CreateOrderModal";

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [modals, setModals] = useState({
    delivery: false,
    proof: false,
    create: false,
  });

  const [selectedData, setSelectedData] = useState({
    order: null,
    proofUrl: "",
  });

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, ordersRes, driversRes] = await Promise.all([
        api.get("/admin/dashboard/stats"),
        api.get("/admin/orders"),
        api.get("/admin/drivers")
      ]);

      setStats(statsRes.data.data || {});
      setOrders(Array.isArray(ordersRes.data.data) ? ordersRes.data.data : []);
      setDrivers(driversRes.data.data || []);
    } catch (error) {
      console.error(error);
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const toggleModal = (key, val) => setModals((prev) => ({ ...prev, [key]: val }));

  const handleAction = async (type, id, payload = null) => {
    try {
      if (type === "verify") {
        await api.post(`/admin/orders/${id}/verify-payment`);
        toggleModal("proof", false);
      } else if (type === "reject" && payload && payload.reason) {
        await api.post(`/admin/orders/${id}/reject-payment`, { reason: payload.reason });
        toggleModal("proof", false);
      } else if (type === "delivery") {
        await api.post(`/admin/orders/${id}/advance-status`, { driver_id: payload });
        toggleModal("delivery", false);
      }
      fetchDashboardData();
    } catch (err) {
      alert(`Error: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await api.post(`/admin/orders/${orderId}/cancel`);
      alert("Pesanan berhasil dibatalkan.");
      fetchDashboardData();
    } catch (err) {
      alert(`Gagal membatalkan: ${err.response?.data?.message || err.message}`);
    }
  };

  const openProof = (order) => {
    if (!order.payment_proof) {
      alert("User belum upload bukti pembayaran.");
      return;
    }
    const baseUrl = api.defaults.baseURL.replace("/api", "");
    const cleanPath = order.payment_proof.replace("public/", "").replace("storage/", "");
    const finalUrl = `${baseUrl}/storage/${cleanPath}`;

    setSelectedData({ order, proofUrl: finalUrl });
    toggleModal("proof", true);
  };

  const openDeliveryModal = (order) => {
    if (order.is_walkin) {
       if(window.confirm("Selesaikan pesanan Walk-in ini?")) {
          handleAction("delivery", order.id);
       }
       return;
    }
    setSelectedData((prev) => ({ ...prev, order }));
    toggleModal("delivery", true);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0 z-10">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">Dashboard Admin</h1>
          <div className="flex gap-3">
            <DownloadReportButton orders={orders} />
            <button onClick={() => toggleModal("create", true)} className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-blue-700 shadow-sm transition-all">
              + Pesanan Baru
            </button>
          </div>
        </div>
      </header>

   
      <main className="flex-1 flex flex-col overflow-hidden">
        {isLoading ? (
          <div className="h-full flex items-center justify-center text-gray-400 font-medium">Memuat data...</div>
        ) : (
          <>
          
            <div className="px-6 py-6 bg-gray-50 flex-shrink-0">
              <StatsCards stats={stats} />
            </div>
            <div className="flex-1 px-6 pb-6 overflow-hidden flex flex-col">
              <OrdersTable
                orders={orders}
                onVerifyPayment={openProof}
                onAdvanceStatus={openDeliveryModal}
                onCancelOrder={handleCancelOrder}
              />
            </div>
          </>
        )}
      </main>

      <ConfirmDeliveryModal 
        isOpen={modals.delivery} 
        onClose={() => toggleModal("delivery", false)} 
        onSubmit={() => handleAction("delivery", selectedData.order?.id, drivers[0]?.id)} 
        order={selectedData.order} 
      />

      <PaymentProofModal
        isOpen={modals.proof}
        onClose={() => toggleModal("proof", false)}
        imageUrl={selectedData.proofUrl}
        order={selectedData.order}
        status={selectedData.order?.status}
        onVerify={() => handleAction("verify", selectedData.order?.id)}
        onReject={(payload) => handleAction("reject", selectedData.order?.id, payload)}
      />

      <CreateOrderModal 
        isOpen={modals.create} 
        onClose={() => toggleModal("create", false)} 
        onSuccess={fetchDashboardData} 
      />
    </div>
  );
}