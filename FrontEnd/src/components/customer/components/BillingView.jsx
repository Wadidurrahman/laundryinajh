import React, { useEffect, useState } from "react";
import api from "../../../utils/api";
import EmptyState from "../../../components/customer/EmptyState.jsx";
import CustomerOrderCard from "./CustomerOrderCard";
import PaymentFormModal from "../../components/customer/PaymentFormModal.jsx";

export default function BillingView({ onPayNow }) {
  const [billings, setBillings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null); 

  const fetchBillings = async () => {
    setLoading(true);
    try {
      const res = await api.get("/customer/orders", {
        params: {
          status: "awaiting_payment,rejected", 
          limit: 50,
        },
      });
      setBillings(res.data.data || []);
    } catch (err) {
      setBillings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBillings();
  }, []);

  const openPaymentModal = (order) => {
    setSelectedOrder(order);
    setIsPaymentModalOpen(true);
  };

  const handleSubmissionSuccess = () => {
    setIsPaymentModalOpen(false);
    setSelectedOrder(null);
    fetchBillings();
  };

  if (loading)
    return (
      <div className="text-center p-12">
        <i className="fas fa-circle-notch fa-spin text-3xl text-orange-500 mb-3"></i>
        <p className="text-gray-500">Mengecek tagihan tertunda...</p>
      </div>
    );

  const awaitingPaymentCount = billings.filter(o => o.status === 'awaiting_payment').length;
  const rejectedCount = billings.filter(o => o.status === 'rejected').length;
  const totalActionNeeded = awaitingPaymentCount + rejectedCount;

  if (billings.length === 0) return <EmptyState icon="fas fa-check-double" text="Luar biasa! Tidak ada tagihan yang perlu dibayar." iconColor="text-green-500" />;

  return (
    <div>
      {/* WARNING NOTIFICATION */}
      {totalActionNeeded > 0 && (
        <div className={`bg-orange-50 border-l-4 p-4 mb-6 rounded-r-lg ${rejectedCount > 0 ? 'border-red-500' : 'border-blue-500'}`}>
          <div className="flex">
            <div className="flex-shrink-0">
              <i className={`fas ${rejectedCount > 0 ? 'fa-exclamation-triangle text-red-500' : 'fa-exclamation-circle text-blue-500'}`}></i>
            </div>
            <div className="ml-3">
              <p className={`text-sm ${rejectedCount > 0 ? 'text-red-700' : 'text-blue-700'}`}>
                Anda memiliki <span className="font-bold">{awaitingPaymentCount} tagihan</span> yang menunggu pembayaran dan <span className="font-bold">{rejectedCount} pesanan</span> yang **ditolak** dan membutuhkan koreksi.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ORDER LIST */}
      <div className="space-y-2">
        {billings.map((order) => (
          <CustomerOrderCard 
            key={order.id} 
            order={order} 
            onPayNow={() => openPaymentModal(order)} 
            onTrackOrder={() => {}} 
          />
        ))}
      </div>
      
      {/* MODAL PEMBAYARAN / KOREKSI */}
      <PaymentFormModal 
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        order={selectedOrder}
        onSuccess={handleSubmissionSuccess}
      />
    </div>
  );
}