import React, { useState, useEffect, useMemo } from "react";
import api from "../../utils/api";
import { 
  Scale, 
  Tag, 
  X, 
  DollarSign, 
  Package, 
  Truck, 
  CheckCircle, 
  AlertTriangle, 
  AlertCircle,
  XCircle // Tambahan icon untuk error
} from "lucide-react";

function BillingFormModal({ isOpen, onClose, order, onSuccess }) {
  const [weight, setWeight] = useState("");
  const [servicePrice, setServicePrice] = useState(0);
  const [isSubmitting, setSubmitting] = useState(false);
  const [isLoadingPrice, setIsLoadingPrice] = useState(false);
  const [priceStatus, setPriceStatus] = useState("idle");
  
  /* State untuk Popup Pesan (Error/Validasi) */
  const [messagePopup, setMessagePopup] = useState({
    show: false,
    title: "",
    message: "",
    isError: false
  });

  const LARGE_ORDER_LIMIT = 20;
  const ABSOLUTE_MAX_LIMIT = 500; 

  const validatedWeight = useMemo(() => {
    const w = parseFloat(weight);
    return isNaN(w) || w < 0 ? 0 : w;
  }, [weight]);

  const isPriceEditable = !isLoadingPrice && (priceStatus === "manual_needed" || priceStatus === "error");
  const shippingCost = order ? parseInt(order.delivery_fee) || 0 : 0;

  const calculateSubtotal = () => {
    const sub = validatedWeight * (parseInt(servicePrice) || 0);
    return Math.ceil(sub); 
  };

  const calculateTotal = () => {
    return calculateSubtotal() + shippingCost;
  };

  useEffect(() => {
    if (isOpen && order) {
      setWeight(order.weight || "");
      setServicePrice(0);
      setPriceStatus("searching");
      setMessagePopup({ ...messagePopup, show: false });
      findPrice(order.service);
    }
  }, [isOpen, order]);

  const handleWeightChange = (e) => {
    const val = e.target.value;
    if (val.length > 6) return; 
    setWeight(val);
  };

  const findPrice = async (serviceName) => {
    if (!serviceName) {
      setPriceStatus("manual_needed");
      return;
    }

    setIsLoadingPrice(true);
    try {
      const res = await api.get("/driver/services");
      let servicesList = res.data?.data || res.data || [];

      if (Array.isArray(servicesList) && servicesList.length > 0) {
        const normalize = (str) =>
          str ? str.toString().toLowerCase().replace(/[^a-z0-9]/g, "") : "";
        const target = normalize(serviceName);
        const matched = servicesList.find((s) => normalize(s.name) === target);

        if (matched && matched.price > 0) {
          setServicePrice(matched.price);
          setPriceStatus("found");
        } else {
          setServicePrice(0);
          setPriceStatus("manual_needed");
        }
      } else {
        setPriceStatus("error");
      }
    } catch (err) {
      setPriceStatus("error");
    } finally {
      setIsLoadingPrice(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validatedWeight <= 0) {
      setMessagePopup({
        show: true,
        title: "Input Tidak Valid",
        message: "Berat laundry belum diisi atau tidak valid.",
        isError: true
      });
      return;
    }

    if (servicePrice <= 0) {
      setMessagePopup({
        show: true,
        title: "Harga Belum Ada",
        message: "Harga layanan belum ditentukan. Harap cek database layanan atau isi manual.",
        isError: true
      });
      return;
    }

    if (validatedWeight > ABSOLUTE_MAX_LIMIT) {
      setMessagePopup({
        show: true,
        title: "Berat Melebihi Batas",
        message: `Maksimal input adalah ${ABSOLUTE_MAX_LIMIT} Kg. Periksa kembali angka yang Anda masukkan.`,
        isError: true
      });
      return;
    }

    const finalTotal = Math.ceil(calculateTotal());

    setSubmitting(true);
    try {
      const payload = {
        weight: validatedWeight,
        service_price: parseInt(servicePrice),
        total_amount: finalTotal, 
        delivery_fee: shippingCost,
        status: "awaiting_payment",
      };

      const res = await api.post(`/driver/orders/${order.id}/billing`, payload);

      if (res.status === 200 || res.status === 201) {
        onSuccess();
        onClose();
      }
    } catch (err) {
      console.error(err);
      setMessagePopup({
        show: true,
    title: "Gagal Simpan",
    message: "Mohon cek kembali input berat Anda.",
    isError: true
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[60] p-4 backdrop-blur-sm">
        <div className="bg-white rounded-lg max-w-md w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          <div className="bg-blue-800 px-5 py-3 flex justify-between items-center text-white">
            <h2 className="text-lg font-bold flex items-center tracking-tight">
              <Scale className="w-5 h-5 mr-3" />
              TIMBANG & TAGIH
            </h2>
            <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="overflow-y-auto p-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">PESANAN ID</span>
                  <p className="text-black font-bold text-base">#{order?.id}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">LAYANAN</span>
                  <p className="text-blue-800 font-bold text-base flex items-center justify-end">
                    <Package className="w-4 h-4 mr-1" />
                    {order?.service}
                  </p>
                </div>
              </div>

              <div className="border-b pb-4">
                <label className="text-sm font-bold text-gray-700 mb-2 flex items-center justify-between">
                  <div className="flex items-center">
                      <Tag className="w-4 h-4 mr-2 text-blue-600" />
                      Berat Laundry (Kg)
                  </div>
                  <div className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-500 font-medium">
                      Hasil Timbang Outlet
                  </div>
                </label>

                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    value={weight}
                    onChange={handleWeightChange}
                    className={`w-full pl-5 pr-16 py-3.5 text-2xl font-black border-2 rounded-lg focus:ring-4 transition-all text-black
                      ${validatedWeight > LARGE_ORDER_LIMIT ? 'border-blue-400 focus:ring-blue-100' : 'border-gray-200 focus:border-blue-600 focus:ring-blue-600/20'}
                    `}
                    placeholder="0.00"
                    required
                    autoFocus
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-lg pointer-events-none">KG</span>
                </div>

                {validatedWeight > LARGE_ORDER_LIMIT && (
                  <div className="mt-2 flex items-start text-blue-800 bg-blue-50 p-3 rounded-lg border border-blue-200 shadow-sm">
                    <Scale className="w-5 h-5 mr-2 flex-shrink-0 text-blue-600" />
                    <div>
                      <p className="text-sm font-bold">Verifikasi Berat: {validatedWeight} Kg</p>
                      <p className="text-xs opacity-80 leading-relaxed mt-1">
                        Pastikan angka ini sesuai dengan hasil timbangan di outlet.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <label className="text-sm font-bold text-gray-700 mb-2 flex items-center">
                  <DollarSign className="w-4 h-4 mr-2 text-blue-600" />
                  Harga per Kg
                </label>
                {priceStatus === "found" ? (
                  <div className="bg-gray-100 border border-gray-200 rounded-lg px-4 py-3 font-bold text-lg flex justify-between items-center text-gray-700">
                    <span>Rp {servicePrice.toLocaleString("id-ID")}</span>
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                ) : (
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">Rp</span>
                    <input
                      type="number"
                      value={servicePrice === 0 ? "" : servicePrice}
                      onChange={(e) => setServicePrice(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg font-bold text-lg text-black focus:border-blue-600 outline-none"
                      placeholder="0"
                      required
                    />
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100">
                <div className="flex justify-between items-center mb-1 px-1 text-xs text-gray-500">
                  <span>Subtotal ({validatedWeight.toFixed(2)} Kg)</span>
                  <span className="font-medium text-black">Rp {calculateSubtotal().toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between items-center mb-3 px-1 text-xs text-gray-500">
                  <span>Ongkos Kirim</span>
                  <span className="font-bold text-gray-700">Rp {shippingCost.toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between items-center mb-3 px-1">
                  <span className="text-gray-900 font-bold text-sm uppercase">Total</span>
                  <span className="text-2xl font-black text-blue-800 tracking-tight">Rp {Math.ceil(calculateTotal()).toLocaleString("id-ID")}</span>
                </div>
              </div>
            </form>
          </div>

          <div className="flex-shrink-0 p-4 border-t border-gray-100 bg-gray-50">
            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 py-3 font-bold text-gray-500 hover:text-gray-700 transition-colors text-sm uppercase">
                Batal
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || validatedWeight <= 0 || servicePrice <= 0}
                className="flex-[2] py-3 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md disabled:opacity-50 transition-all text-sm uppercase"
              >
                {isSubmitting ? "Mengirim..." : "Kirim Tagihan"}
              </button>
            </div>
          </div>
        </div>
      </div>
      {messagePopup.show && (
        <div className="fixed inset-0 flex items-center justify-center z-[70] p-4 bg-black/40 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-sm shadow-2xl rounded-lg border border-gray-200 overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${messagePopup.isError ? 'bg-red-100' : 'bg-blue-100'}`}>
                {messagePopup.isError ? (
                  <XCircle className="w-6 h-6 text-red-600" />
                ) : (
                  <Info className="w-6 h-6 text-blue-600" />
                )}
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{messagePopup.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {messagePopup.message}
              </p>
            </div>
            <div className="bg-gray-50 p-4">
              <button 
                onClick={() => setMessagePopup({ ...messagePopup, show: false })} 
                className={`w-full py-2.5 text-sm font-bold text-white rounded-md transition-colors ${messagePopup.isError ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default BillingFormModal;