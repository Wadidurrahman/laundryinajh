import React, { useEffect, useState, useCallback, useRef } from "react";
import api from "../../../utils/api";
import EmptyState from "../../../components/customer/EmptyState.jsx";
import CustomerOrderCard from "./CustomerOrderCard";
import Pagination from "../../../components/common/Pagination";
import { AlertTriangle, X } from "lucide-react";

export default function AllOrdersView({ onTrackOrder, onPayNow, filters, refreshTrigger, onOrdersLoaded }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const abortControllerRef = useRef(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false); 

  const { status, limit } = filters;

  const fetchOrders = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);

    try {
      const res = await api.get("/customer/orders", {
        params: {
          page: currentPage,
          limit: limit,
          status: status,
        },
        signal: controller.signal,
      });

      if (res.data.success) {
        const fetchedOrders = (res.data.data || []).sort((a, b) => b.id - a.id);
        setOrders(fetchedOrders);
        setMeta(res.data.meta);

        if (onOrdersLoaded) {
          onOrdersLoaded(fetchedOrders);
        }
      }
    } catch (err) {
      if (err.name === "CanceledError") return;
      setOrders([]);
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false);
      }
    }
  }, [currentPage, limit, status, onOrdersLoaded]);

  useEffect(() => {
    setCurrentPage(1);
  }, [status, limit]);

  useEffect(() => {
    fetchOrders();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchOrders, refreshTrigger]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  
  const openCancelModal = (orderId) => {
    setSelectedOrderId(orderId);
    setIsModalOpen(true);
  };

 
  const confirmCancelOrder = async () => {
    if (!selectedOrderId) return;
    
    setIsCancelling(true); 

    try {
      const res = await api.post(`/customer/orders/${selectedOrderId}/cancel`);

      if (res.data.success) {
        setIsModalOpen(false);
        setSelectedOrderId(null);
        fetchOrders(); 
      }
    } catch (err) {
      alert(err.response?.data?.message || "Gagal membatalkan pesanan.");
    } finally {
      setIsCancelling(false); 
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 space-y-4 text-gray-400">
        <i className="fas fa-circle-notch fa-spin text-3xl text-blue-600"></i>
        <p className="font-medium animate-pulse">Memuat daftar pesanan...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="h-full flex items-center justify-center min-h-[300px]">
        <EmptyState icon={status ? "fas fa-search" : "fas fa-box-open"} text={status ? "Tidak ditemukan pesanan dengan status ini." : "Belum ada riwayat pesanan."} />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4 relative">
      {orders.map((order) => (
        <CustomerOrderCard 
          key={order.id} 
          order={order} 
          onTrackOrder={onTrackOrder} 
          onPayNow={onPayNow} 
          // Ubah disini: Panggil fungsi buka modal
          onCancelOrder={() => openCancelModal(order.id)}
        />
      ))}
      <Pagination meta={meta} onPageChange={handlePageChange} />

      {/* --- MODAL KONFIRMASI (POPUP) --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
          
          {/* Backdrop Gelap (Blur) */}
          <div 
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => !isCancelling && setIsModalOpen(false)} // Klik luar untuk tutup (jika tidak sedang loading)
          ></div>

          {/* Kotak Modal */}
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-scale-up border border-gray-100">
            
            {/* Tombol Close (X) */}
            <button 
              onClick={() => setIsModalOpen(false)}
              disabled={isCancelling}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icon & Judul */}
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Batalkan Pesanan?</h3>
              <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                Apakah Anda yakin ingin membatalkan pesanan ini? Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>

            {/* Tombol Aksi */}
            <div className="flex gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                disabled={isCancelling}
                className="flex-1 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Kembali
              </button>
              
              <button
                onClick={confirmCancelOrder}
                disabled={isCancelling}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 shadow-lg shadow-red-200 transition-all active:scale-95 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isCancelling ? (
                   <>
                     <i className="fas fa-circle-notch fa-spin mr-2"></i> Memproses...
                   </>
                ) : (
                   "Ya, Batalkan"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}