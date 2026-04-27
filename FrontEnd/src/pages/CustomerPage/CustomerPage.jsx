import React, { useState, useCallback } from "react";
import CustomerPageHeader from "../../components/customer/components/NewOrderModal/CustomerPageHeader";
import AllOrdersView from "../../components/customer/components/AllOrdersView";
import NewOrderModal from "../../components/customer/components/NewOrderModal/NewOrderModal";
import OrderTrackingModal from "../../components/customer/components/OrderTrackingModal";
import PaymentFormModal from "../../components/customer/components/PaymentFormModal";

const PaymentAlert = ({ count, onQuickPay }) => {
  if (count === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 mb-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-sm shadow-sm animate-fade-in-down">
      <div className="flex items-center gap-3 mb-2 sm:mb-0">
        <div className="p-2 bg-amber-100 rounded-full text-amber-600">
          <i className="fas fa-exclamation-triangle"></i>
        </div>
        <p className="font-medium">
          Anda memiliki <strong>{count}</strong> pesanan menunggu pembayaran.
        </p>
      </div>
      <button onClick={onQuickPay} className="text-amber-700 font-bold hover:text-amber-800 hover:underline text-xs sm:text-sm whitespace-nowrap ml-auto sm:ml-4 transition-colors">
        Bayar Sekarang <i className="fas fa-arrow-right ml-1"></i>
      </button>
    </div>
  );
};

export default function CustomerPage({ user }) {
  const [activeModal, setActiveModal] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [pendingPaymentInfo, setPendingPaymentInfo] = useState({
    count: 0,
    quickPayOrder: null,
  });

  const [filters, setFilters] = useState({
    status: "",
    limit: 10,
  });

  const handleOpenModal = (modalName, order = null) => {
    if ((modalName === "tracking" || modalName === "payment") && !order) return;
    setSelectedOrder(order);
    setActiveModal(modalName);
  };

  const handleCloseModal = () => setActiveModal(null);

  const triggerRefresh = (modalToClose) => {
    setRefreshKey((prev) => prev + 1);
    if (modalToClose) setActiveModal(null);
  };

  const handleOrdersLoaded = useCallback((orders) => {
    const unpaidOrders = orders.filter((o) => o.status === "awaiting_payment");
    setPendingPaymentInfo({
      count: unpaidOrders.length,
      quickPayOrder: unpaidOrders.length > 0 ? unpaidOrders[0] : null,
    });
  }, []);

  const handleQuickPay = () => {
    if (pendingPaymentInfo.quickPayOrder) {
      handleOpenModal("payment", pendingPaymentInfo.quickPayOrder);
    }
  };

  const handlePayNowFromList = (order) => {
    handleOpenModal("payment", order);
  };

  const firstName = user?.username?.split(" ")[0] || "Pelanggan";

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden font-sans">
      <div className="flex-shrink-0 z-20 bg-white shadow-sm">
        <CustomerPageHeader user={user} />
      </div>

      <main className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 gap-4 overflow-hidden">
        <div className="flex-shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
              Hai, {firstName} 
            </h1>
            <p className="text-gray-500 text-sm mt-1">Pantau status laundrymu atau buat pesanan baru disini.</p>
          </div>
          <button
            onClick={() => handleOpenModal("new-order")}
            className="group w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-blue-700 rounded-lg shadow-md hover:bg-blue-800 hover:shadow-lg transition-all active:scale-95"
          >
            <i className="fas fa-plus-circle transition-transform group-hover:rotate-90"></i>
            <span>Buat Pesanan</span>
          </button>
        </div>

        <div className="flex-1 flex flex-col bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex-shrink-0 flex items-center justify-end px-5 py-3 border-b border-gray-100 bg-white z-10">
            <div className="relative w-full sm:w-auto">
              <select
                value={filters.status}
                onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
                className="w-full sm:w-56 appearance-none pl-10 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all cursor-pointer hover:bg-gray-100"
              >
                <option value="">Semua Status</option>
                <option value="pending">Menunggu Konfirmasi</option>
                <option value="processing">Sedang Diproses</option>
                <option value="awaiting_payment">Perlu Dibayar</option>
                <option value="delivered">Selesai</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
              <i className="fas fa-filter absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none"></i>
              <i className="fas fa-chevron-down absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none"></i>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 relative scroll-smooth custom-scrollbar">
            <PaymentAlert count={pendingPaymentInfo.count} onQuickPay={handleQuickPay} />

            <div className="w-full overflow-x-auto min-h-[300px]">
              <AllOrdersView refreshTrigger={refreshKey} filters={filters} onTrackOrder={(order) => handleOpenModal("tracking", order)} onPayNow={handlePayNowFromList} onOrdersLoaded={handleOrdersLoaded} />
            </div>
          </div>
        </div>
      </main>

      <NewOrderModal isOpen={activeModal === "new-order"} onClose={handleCloseModal} onOrderCreated={() => triggerRefresh("new-order")} user={user} />
      <OrderTrackingModal isOpen={activeModal === "tracking"} onClose={handleCloseModal} order={selectedOrder} />
      <PaymentFormModal isOpen={activeModal === "payment"} onClose={handleCloseModal} order={selectedOrder} onSuccess={() => triggerRefresh("payment")} />
    </div>
  );
}
