import React, { useState, useEffect, useMemo } from "react";
import api from "../../../utils/api";

const initialState = {
  phone: "",
  customer_name: "",
  service_id: "",
  weight: "",
  address: "",
  is_walkin: true,
  total_amount: 0,
  payment_method: "cash",
};

const APP_NAME = "Milano Laundry";

export default function CreateOrderModal({ isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState(initialState);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checkingUser, setCheckingUser] = useState(false);
  
  // State baru untuk menyimpan data pesanan yang berhasil dibuat
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialState);
      setCreatedOrder(null); // Reset state sukses
      api
        .get("/services-list")
        .then((res) => setServices(res.data.data || []))
        .catch(() => setServices([]));
    }
  }, [isOpen]);

  const selectedService = useMemo(() => {
    return services.find((svc) => svc.id === parseInt(formData.service_id));
  }, [formData.service_id, services]);

  const calculatedPrice = useMemo(() => {
    const weightVal = parseFloat(formData.weight) || 0;
    const pricePerKg = selectedService ? selectedService.price : 0;
    return weightVal * pricePerKg;
  }, [formData.weight, selectedService]);

  useEffect(() => {
    setFormData((prev) => ({ ...prev, total_amount: calculatedPrice }));
  }, [calculatedPrice]);

  const handlePhoneBlur = async () => {
    if (formData.phone.length > 9) {
      setCheckingUser(true);
      try {
        const res = await api.get(`/admin/users/check-phone?phone=${formData.phone}`);
        if (res.data.exists) {
          setFormData((prev) => ({ ...prev, customer_name: res.data.name }));
        }
      } catch (err) {
      } finally {
        setCheckingUser(false);
      }
    }
  };

  useEffect(() => {
  if (!formData.is_walkin) {
    setFormData((prev) => ({ ...prev, payment_method: "qris" }));
  }
}, [formData.is_walkin]);



  const handleSubmit = async (e) => {
    e.preventDefault();
    if (calculatedPrice <= 0 || (formData.weight || 0) <= 0) {
      alert("Mohon masukkan berat dan layanan yang valid.");
      return;
    }

    setLoading(true);

    const payload = {
  ...formData,
  service_id: parseInt(formData.service_id),
  weight: parseFloat(formData.weight),
  total_amount: calculatedPrice,
  address: formData.is_walkin ? "Walk-in Customer" : formData.address,
  payment_method: formData.is_walkin ? formData.payment_method : "qris",
};


    try {
      const res = await api.post("/admin/orders", payload);
      const orderId = res.data.data.invoice_id || res.data.data.id;

      // Sukses: Simpan data ke state khusus, JANGAN langsung buka WA di sini
      setCreatedOrder({
        id: orderId,
        customer_name: formData.customer_name,
        phone: formData.phone,
      });

      if (onSuccess) onSuccess();
      // Jangan onClose() dulu, biarkan user melihat layar sukses
    } catch (err) {
      alert(err.response?.data?.message || "Gagal membuat/menyimpan pesanan");
    } finally {
      setLoading(false);
    }
  };

  // Fungsi khusus untuk buka WA (Klik Langsung = Anti Blokir)
  const openWhatsApp = () => {
    if (!createdOrder) return;
    
    const formattedPhone = createdOrder.phone.replace(/^0/, "62");
    const waMessage = `Yth. Bapak/Ibu ${createdOrder.customer_name},\n\nPesanan Anda telah berhasil dibuat. Nomor Invoice Anda adalah *#${createdOrder.id}*.\n\nAnda dapat melihat detail dan status pesanan kapan saja melalui website resmi ${APP_NAME}.\n\nTerima kasih atas kepercayaan Anda.`;

    window.open(`https://wa.me/${formattedPhone}?text=${encodeURIComponent(waMessage)}`, "_blank");
    
    // Tutup modal setelah buka WA
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900/60 flex items-center justify-center z-[70] p-4 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-2xl border border-gray-300 w-full max-w-lg flex flex-col max-h-[90vh]">
        
        {/* TAMPILAN SUKSES (Jika pesanan sudah tersimpan) */}
        {createdOrder ? (
          <div className="p-8 flex flex-col items-center text-center space-y-6 animate-fade-in">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-2">
              <i className="fas fa-check text-3xl text-green-600"></i>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900">Pesanan Berhasil!</h3>
              <p className="text-gray-500 mt-2">Invoice: <span className="font-mono font-bold text-gray-800">#{createdOrder.id}</span></p>
            </div>
            
            <div className="w-full space-y-3 pt-4">
              <button
                onClick={openWhatsApp}
                className="w-full py-3 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold shadow-lg transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <i className="fab fa-whatsapp text-xl"></i> KIRIM NOTA KE WA
              </button>
              
              <button
                onClick={onClose}
                className="w-full py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-colors"
              >
                Tutup (Tanpa Kirim WA)
              </button>
            </div>
          </div>
        ) : (
          /* TAMPILAN FORM (Jika belum submit) */
          <>
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-white rounded-t-lg">
              <h2 className="text-xl font-bold text-gray-900 tracking-tight">INPUT PESANAN BARU</h2>
              <button onClick={onClose} className="text-gray-400 hover:text-red-600 transition-colors">
                <i className="fas fa-times text-lg"></i>
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar">
              <form onSubmit={handleSubmit} className="space-y-6">
                 {/* ... (KODE FORM SAMA SEPERTI SEBELUMNYA) ... */}
                 
                 <div className="flex items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-300">
                  <div>
                    <span className="font-bold text-gray-900 text-sm block">JENIS PESANAN</span>
                    <span className="text-xs text-gray-600">{formData.is_walkin ? "Pelanggan Datang (Walk-in)" : "Perlu Penjemputan (Delivery)"}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, is_walkin: !formData.is_walkin, address: "" })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-xl transition-colors focus:outline-none ${formData.is_walkin ? "bg-blue-600" : "bg-gray-400"}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-xl bg-white transition-transform ${formData.is_walkin ? "translate-x-6" : "translate-x-1"}`} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nomor WhatsApp</label>
                    <div className="relative">
                      <input
                        type="number"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
                        placeholder="Contoh: 08123456789"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        onBlur={handlePhoneBlur}
                        required
                      />
                      {checkingUser && (
                        <div className="absolute right-3 top-2.5 text-xs text-blue-600 flex items-center">
                          <i className="fas fa-spinner fa-spin mr-1"></i> Cek Data...
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nama Pelanggan</label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={formData.customer_name}
                      onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Layanan</label>
                    <select
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                      value={formData.service_id}
                      onChange={(e) => setFormData({ ...formData, service_id: e.target.value })}
                      required
                    >
                      <option value="">-- Pilih --</option>
                      {services.map((svc) => (
                        <option key={svc.id} value={svc.id}>
                          {svc.name} (Rp {svc.price.toLocaleString("id-ID")}/Kg)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Berat (Kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      placeholder="0.0"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-dashed border-gray-300 space-y-3">
  <label className="block text-xs font-bold text-gray-700 uppercase">
    Metode Pembayaran
  </label>

  <div className="grid grid-cols-2 gap-3">
    <button
      type="button"
      disabled={!formData.is_walkin}
      onClick={() => setFormData({ ...formData, payment_method: "cash" })}
      className={`py-2 rounded-md border font-bold text-sm transition
        ${formData.payment_method === "cash"
          ? "bg-blue-600 text-white border-blue-600"
          : "bg-white text-gray-500 border-gray-300"}
        ${!formData.is_walkin && "opacity-40 cursor-not-allowed"}
      `}
    >
      CASH
    </button>

    <button
      type="button"
      onClick={() => setFormData({ ...formData, payment_method: "qris" })}
      className={`py-2 rounded-md border font-bold text-sm transition
        ${formData.payment_method === "qris"
          ? "bg-blue-600 text-white border-blue-600"
          : "bg-white text-gray-500 border-gray-300"}
      `}
    >
      QRIS
    </button>
  </div>

  {!formData.is_walkin && (
    <p className="text-[11px] text-gray-500">
      Pesanan online otomatis menggunakan QRIS
    </p>
  )}
</div>

                <div className="pt-2 border-t border-dashed border-gray-300 space-y-4">
                  <div className="bg-blue-50 p-4 rounded-md border border-blue-300 flex justify-between items-center">
                    <span className="text-sm font-bold text-blue-700 uppercase">TOTAL TAGIHAN FINAL</span>
                    <span className="font-extrabold text-2xl text-blue-900">Rp {calculatedPrice.toLocaleString("id-ID")}</span>
                  </div>
                </div>

                {!formData.is_walkin && (
                  <div className="pt-2 border-t border-dashed border-gray-300">
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Alamat Penjemputan</label>
                    <textarea
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      rows="2"
                      placeholder="Jalan, Nomor Rumah, Patokan..."
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      required={!formData.is_walkin}
                    />
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4 mt-2 border-t border-gray-200">
                  <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors uppercase tracking-wide">
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={loading || calculatedPrice <= 0}
                    className="px-6 py-2 text-sm font-bold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center uppercase tracking-wide"
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-circle-notch fa-spin mr-2"></i> Proses...
                      </>
                    ) : (
                      "Simpan & Lanjut"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}