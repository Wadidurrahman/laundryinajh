import React, { useState, useEffect, useRef, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import api from "../../../../utils/api";
import { Info, MapPin, Navigation } from "lucide-react";

// --- 1. PERBAIKAN IKON PETA AGAR TIDAK HILANG/RUSAK ---
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});
L.Marker.prototype.options.icon = DefaultIcon;

// Ganti dengan koordinat toko Anda yang asli
const DEFAULT_SHOP_LOC = { lat: -7.8011945, lng: 110.364917 }; 

// --- 2. KOMPONEN PEMBANTU UNTUK GESER PETA OTOMATIS ---
function RecenterMap({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView([position.lat, position.lng], 16, { animate: true });
    }
  }, [position, map]);
  return null;
}

// --- 3. KOMPONEN MARKER YANG BISA DIGESER ---
function LocationMarker({ position, setPosition }) {
  const markerRef = useRef(null);

  // Klik peta untuk pindah pin
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  // Drag/Geser pin manual
  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          setPosition(marker.getLatLng());
        }
      },
    }),
    [setPosition]
  );

  return position === null ? null : (
    <Marker
      position={position}
      draggable={true}
      eventHandlers={eventHandlers}
      ref={markerRef}
    >
      <Popup>Titik Jemput (Geser jika kurang pas)</Popup>
    </Marker>
  );
}

// --- 4. KOMPONEN UTAMA ---
export default function LocationPinStep({ orderData, onNext, onPrev, userProfile }) {
  // State Form (Hanya Nama, HP, dan Alamat)
  const [formData, setFormData] = useState({
    customerName: orderData.customerName || userProfile?.name || "",
    phone: orderData.location?.phone || userProfile?.phone || "",
    detailAddress: orderData.location?.detailAddress || "",
  });

  // State Posisi (Koordinat)
  const [position, setPosition] = useState(
    orderData.location?.latitude && orderData.location?.longitude 
      ? { lat: orderData.location.latitude, lng: orderData.location.longitude } 
      : null
  );

  const [shopLocation, setShopLocation] = useState(DEFAULT_SHOP_LOC);
  const [deliveryInfo, setDeliveryInfo] = useState({ distance: 0, fee: 0, isFree: true });

  // Ambil Lokasi Toko dari API (Jika ada)
  useEffect(() => {
    const fetchShopProfile = async () => {
        try {
            const res = await api.get('/public/shop-profile');
            const data = res.data.data;
            if (data && data.store_latitude && data.store_longitude) {
                setShopLocation({
                    lat: parseFloat(data.store_latitude),
                    lng: parseFloat(data.store_longitude)
                });
            }
        } catch (error) {
            // Abaikan error, pakai default
        }
    };
    fetchShopProfile();
  }, []);

  // Hitung Jarak & Ongkir Realtime
  useEffect(() => {
    if (position && shopLocation) {
        const calculateDistance = (lat1, lon1, lat2, lon2) => {
            const R = 6371; 
            const dLat = (lat2 - lat1) * (Math.PI / 180);
            const dLon = (lon2 - lon1) * (Math.PI / 180);
            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
                      Math.sin(dLon / 2) * Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            return R * c; 
        };

        const dist = calculateDistance(shopLocation.lat, shopLocation.lng, position.lat, position.lng);
        
        // ATURAN ONGKIR:
        const FREE_DISTANCE_KM = 2.0; 
        const PRICE_PER_KM = 2000;    

        let fee = 0;
        let isFree = true;

        if (dist > FREE_DISTANCE_KM) {
            isFree = false;
            const extraKm = Math.ceil(dist - FREE_DISTANCE_KM);
            fee = extraKm * PRICE_PER_KM;
        }

        setDeliveryInfo({
            distance: dist.toFixed(1),
            fee: fee,
            isFree: isFree
        });
    }
  }, [position, shopLocation]);

  // Isi Data Otomatis saat Profile User dimuat
  useEffect(() => {
    if (userProfile && !formData.customerName) {
      setFormData((prev) => ({
        ...prev,
        customerName: userProfile.name || "",
        phone: userProfile.phone || "",
        detailAddress: userProfile.address || ""
      }));
    }
  }, [userProfile]);

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => alert("Gagal mengambil lokasi. Pastikan GPS aktif."),
        { enableHighAccuracy: true }
      );
    } else {
      alert("Browser tidak mendukung Geolocation.");
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.customerName) return alert("Nama wajib diisi");
    if (!formData.phone) return alert("Nomor WhatsApp wajib diisi");
    if (!formData.detailAddress) return alert("Detail alamat wajib diisi");
    
    // VALIDASI PENTING: Mencegah data NULL
    if (!position || position.lat === 0) {
        return alert("⚠️ Mohon KLIK PETA atau tombol 'Lokasi Saya' agar Driver tahu posisi jemput.");
    }

    // Kirim data yang sudah valid
    onNext({
      customerName: formData.customerName,
      location: {
        phone: formData.phone,
        detailAddress: formData.detailAddress,
        latitude: position.lat,
        longitude: position.lng,
      },
      // Notes dihapus dari UI tapi tetap dikirim string kosong agar backend tidak error
      notes: "-", 
      deliveryFee: deliveryInfo.fee,
      distance: deliveryInfo.distance
    });
  };

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <h3 className="text-lg font-bold text-gray-900">Titik Penjemputan</h3>
        <p className="text-xs text-gray-500">Isi alamat dan pastikan titik peta sesuai.</p>
      </div>

      {/* FORM INPUT (Tanpa Catatan) */}
      <form id="location-form" onSubmit={handleSubmit} className="space-y-3 p-4 border border-gray-200 rounded-xl bg-gray-50">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Nama Penerima</label>
            <input 
              type="text" 
              name="customerName" 
              value={formData.customerName} 
              onChange={handleChange} 
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500" 
              placeholder="Nama Anda"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Nomor WhatsApp</label>
            <input 
              type="tel" 
              name="phone" 
              value={formData.phone} 
              onChange={handleChange} 
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500" 
              placeholder="08..."
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Detail Alamat</label>
          <textarea 
            name="detailAddress" 
            rows="2" 
            value={formData.detailAddress} 
            onChange={handleChange} 
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Jalan, Nomor Rumah, Patokan (Pagar Hitam)"
          ></textarea>
        </div>
      </form>

      {/* INFO ONGKIR */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-3 items-start">
        <div className="text-blue-600 mt-0.5 shrink-0">
          <Info className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-blue-800 uppercase">Info Ongkos Kirim</h4>
          <ul className="text-xs text-blue-700 mt-1 space-y-1 list-disc pl-4">
            <li>Jarak <span className="font-bold">0 - 2 KM</span>: <span className="bg-green-200 text-green-800 px-1.5 py-0.5 rounded font-bold ml-1 text-[10px]">GRATIS</span></li>
            <li>Lebih dari 2 KM: <span className="font-bold">Rp 2.000 / km</span></li>
          </ul>
        </div>
      </div>

      {/* PETA DENGAN CONTAINER ISOLATE (Mencegah Amburadul) */}
      <div className="relative w-full h-64 rounded-xl overflow-hidden border-2 border-gray-300 shadow-sm isolate z-0">
        <MapContainer 
            center={position || DEFAULT_SHOP_LOC} 
            zoom={15} 
            scrollWheelZoom={true} 
            style={{ height: "100%", width: "100%" }}
        >
          <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <RecenterMap position={position} />
          <LocationMarker position={position} setPosition={setPosition} />
        </MapContainer>
        
        <button 
            type="button" 
            onClick={handleGetLocation} 
            className="absolute bottom-4 right-4 z-[400] bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-xl font-bold text-xs flex items-center hover:bg-indigo-700 transition-all"
        >
          <Navigation className="w-4 h-4 mr-2" /> Lokasi Saya
        </button>
      </div>

      {/* RANGKUMAN BIAYA */}
      {position && (
        <div className={`mt-2 p-3 rounded-lg border flex justify-between items-center ${deliveryInfo.isFree ? "bg-green-50 border-green-200" : "bg-orange-50 border-orange-200"}`}>
            <div>
                <p className="text-[10px] uppercase font-bold text-gray-500">Jarak dari Toko</p>
                <p className="font-bold text-gray-800">{deliveryInfo.distance} KM</p>
            </div>
            <div className="text-right">
                <p className="text-[10px] uppercase font-bold text-gray-500">Biaya Ongkir</p>
                <p className={`font-bold text-lg ${deliveryInfo.isFree ? "text-green-600" : "text-orange-600"}`}>
                    {deliveryInfo.isFree ? "GRATIS" : `Rp ${deliveryInfo.fee.toLocaleString("id-ID")}`}
                </p>
            </div>
        </div>
      )}

      {/* TOMBOL AKSI */}
      <div className="flex gap-3 pt-3 border-t border-gray-200">
        <button type="button" onClick={onPrev} className="flex-1 py-3 bg-gray-200 text-gray-700 font-bold rounded-lg text-sm hover:bg-gray-300 transition-colors">
          Kembali
        </button>
        <button type="submit" form="location-form" className="flex-[2] py-3 bg-indigo-600 text-white font-bold rounded-lg text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200/50">
          Lanjut
        </button>
      </div>
    </div>
  );
}