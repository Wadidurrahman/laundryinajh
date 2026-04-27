import React, { useState } from "react";
import { 
  MoreVertical, Camera, FileText, CheckCircle, XCircle, 
  AlertCircle, Trash2, Calendar, Package 
} from "lucide-react";

export default function OrdersTable({ orders, onVerifyPayment, onAdvanceStatus, onCancelOrder }) {
  const [previewImage, setPreviewImage] = useState(null);
  const [previewTitle, setPreviewTitle] = useState("");
  const [activeMenuId, setActiveMenuId] = useState(null);

  const getImageUrl = (path) => {
    if (!path) return null;
    return path.startsWith("http") ? path : `/storage/${path}`;
  };

  const openPreview = (path, title) => {
    if (path) {
      setPreviewImage(getImageUrl(path));
      setPreviewTitle(title);
      setActiveMenuId(null);
    }
  };

  const formatRupiah = (val) => 
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(val || 0);

  const StatusBadge = ({ status }) => {
    const styles = {
      pending: "bg-gray-100 text-gray-600 border-gray-200",
      confirmed: "bg-blue-50 text-blue-700 border-blue-200",
      on_pickup: "bg-blue-50 text-blue-700 border-blue-200",
      picked_up: "bg-blue-100 text-blue-800 border-blue-200",
      processing: "bg-blue-100 text-blue-800 border-blue-200",
      ready_delivery: "bg-blue-600 text-white border-blue-600",
      delivering: "bg-blue-600 text-white border-blue-600",
      completed: "bg-green-100 text-green-700 border-green-200",
      delivered: "bg-green-100 text-green-700 border-green-200",
      awaiting_payment: "bg-gray-100 text-gray-700 border-gray-200",
      awaiting_verification: "bg-blue-600 text-white border-blue-600",
      cancelled: "bg-white text-red-600 border-red-200",
      rejected: "bg-white text-red-600 border-red-200",
    };

    const style = styles[status] || "bg-gray-50 text-gray-500 border-gray-200";
    
    return (
      <span className={`inline-block px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide border ${style}`}>
        {status ? status.replace(/_/g, " ") : "-"}
      </span>
    );
  };

  const PrimaryActionButton = ({ order }) => {
    const btnBase = "w-full py-2 text-[11px] font-bold rounded-md shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]";
    
    if (order.status === 'awaiting_verification') {
      return (
        <button 
          onClick={() => onVerifyPayment(order)}
          className={`${btnBase} bg-blue-600 hover:bg-blue-700 text-white`}
        >
          <CheckCircle className="w-3.5 h-3.5" /> Verifikasi Bayar
        </button>
      );
    }
    if (order.status === 'processing') {
      return (
        <button 
          onClick={() => onAdvanceStatus(order)}
          className={`${btnBase} bg-blue-600 hover:bg-blue-700 text-white`}
        >
          {order.is_walkin ? <CheckCircle className="w-3.5 h-3.5" /> : <Package className="w-3.5 h-3.5" />}
          {order.is_walkin ? 'Selesai' : 'Siap Antar'}
        </button>
      );
    }
    return null; 
  };

  const canCancel = (status) => ['confirmed', 'on_pickup', 'picked_up', 'awaiting_payment', 'pending'].includes(status);

  return (
    <div className="bg-white border border-gray-200 shadow-sm flex flex-col h-full text-gray-800 rounded-lg overflow-hidden">
      <div className="overflow-auto flex-1 custom-scrollbar"> 
        <table className="w-full text-sm text-left border-collapse">
          <thead className="bg-gray-50 text-gray-900 border-b border-gray-200 uppercase text-[10px] font-bold tracking-wider sticky top-0 z-10">
            <tr>
              <th className="px-4 py-3 w-28 text-left bg-gray-50">Invoice</th>
              <th className="px-2 py-3 w-1/5 text-center bg-gray-50">Pelanggan</th>
              <th className="px-2 py-3 w-1/6 text-center bg-gray-50">Layanan</th>
              <th className="px-2 py-3 w-32 text-center bg-gray-50">Total</th>
              <th className="px-2 py-3 w-28 text-center bg-gray-50">Status</th>
              <th className="px-4 py-3 w-48 text-center bg-gray-50">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {orders.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-gray-400">
                  <div className="flex flex-col items-center gap-2">
                    <AlertCircle className="w-8 h-8 opacity-30" />
                    <span className="text-sm font-medium">Belum ada pesanan</span>
                  </div>
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-4 py-3 align-middle text-left">
                    <div className="flex flex-col gap-1">
                      <span className="font-mono font-bold text-blue-600 text-xs">#{order.invoice_id || order.id}</span>
                      <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
                        <Calendar className="w-3 h-3" />
                        <span>{order.created_at?.substring(0, 10)}</span>
                      </div>
                    </div>
                  </td>

                  <td className="px-2 py-3 align-middle">
                    <div className="flex flex-col items-center justify-center gap-1 text-center">
                      <span className="font-bold text-gray-900 text-xs truncate max-w-[140px]" title={order.customer_name}>
                        {order.customer_name}
                      </span>
                      <span className="text-[10px] text-gray-500 truncate max-w-[160px]">
                        {order.address || "No Location"}
                      </span>
                    </div>
                  </td>

                  <td className="px-2 py-3 align-middle text-center">
                      <span className="text-xs font-semibold text-gray-700 bg-white px-2 py-1 rounded border border-gray-200 shadow-sm">
                         {order.service || "-"}
                      </span>
                  </td>

                  <td className="px-2 py-3 align-middle text-center">
                    <div className="flex flex-col items-center gap-1">
                        <span className={`text-[11px] font-bold ${order.total_amount > 0 ? "text-gray-900" : "text-gray-400"}`}>
                          {formatRupiah(order.total_amount)}
                        </span>
                        {order.weight > 0 && (
                          <span className="text-[9px] text-gray-500 font-medium">
                            {order.payment_method || "qris"}
                          </span>
                        )}
                    </div>
                  </td>

                  <td className="px-2 py-3 align-middle text-center">
                    <StatusBadge status={order.status} />
                  </td>

                  <td className="px-4 py-3 align-middle relative">
                    <div className="flex items-center justify-center gap-3">
                      <div className="flex-1">
                        <PrimaryActionButton order={order} />
                      </div>
                      
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuId(activeMenuId === order.id ? null : order.id);
                        }}
                        className="p-2 rounded-md hover:bg-gray-200 text-gray-500 hover:text-gray-900 transition-colors"
                      >
                        <MoreVertical className="w-5 h-5" /> 
                      </button>
                    </div>

                    {activeMenuId === order.id && (
                      <>
                        <div className="fixed inset-0 z-20 cursor-default" onClick={() => setActiveMenuId(null)}></div>
                        <div className="absolute right-10 top-1/2 -translate-y-1/2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-30 py-1 flex flex-col text-left animate-in fade-in zoom-in-95 duration-100">
                          <div className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 bg-gray-50">Opsi Lainnya</div>
                          
                          <button disabled={!order.pickup_proof} onClick={() => openPreview(order.pickup_proof, `Jemput #${order.invoice_id}`)} className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-40 flex items-center gap-2">
                            <Camera className="w-3.5 h-3.5 text-blue-600" /> Foto Penjemputan
                          </button>
                          <button disabled={!order.delivery_proof} onClick={() => openPreview(order.delivery_proof, `Antar #${order.invoice_id}`)} className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-40 flex items-center gap-2">
                            <CheckCircle className="w-3.5 h-3.5 text-blue-600" /> Foto Pengantaran
                          </button>
                          <button disabled={!order.payment_proof} onClick={() => openPreview(order.payment_proof, `Bayar #${order.invoice_id}`)} className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-40 flex items-center gap-2">
                            <FileText className="w-3.5 h-3.5 text-blue-600" /> Bukti Pembayaran
                          </button>

                          {canCancel(order.status) && (
                            <>
                              <div className="my-1 border-t border-gray-100"></div>
                              <button onClick={() => { if(window.confirm("Batalkan pesanan ini?")) { onCancelOrder(order.id); setActiveMenuId(null); }}} className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 font-bold">
                                <Trash2 className="w-3.5 h-3.5" /> Batalkan Pesanan
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {previewImage && (
        <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setPreviewImage(null)}>
          <div className="relative max-w-2xl w-full flex flex-col items-center">
             <div className="w-full flex justify-between items-center text-white mb-4 px-2">
              <h3 className="font-bold text-lg tracking-wide">{previewTitle}</h3>
              <button onClick={() => setPreviewImage(null)} className="p-1 rounded-full hover:bg-white/20 transition-colors"><XCircle className="w-8 h-8 text-white" /></button>
            </div>
            <img src={previewImage} alt="Preview" className="max-h-[80vh] w-auto rounded-lg shadow-2xl border border-white/10" onClick={(e) => e.stopPropagation()} />
          </div>
        </div>
      )}
    </div>
  );
}