import React from "react";

const SERVICES = ["Cuci Kering", "Cuci Setrika", "Dry Cleaning", "Cuci Basah"];
const INFO_LINKS = ["Tentang Kami", "Panduan", "Kontak Admin"];

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-10 border-t border-gray-800 text-sm font-sans">
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        {/* --- MAIN CONTENT (Compact Grid) --- */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 text-white mb-3">
              <i className="fas fa-tshirt text-gray-500 text-xl"></i>
              <span className="text-xl font-bold tracking-tight">MilanoLaundry</span>
            </div>
            <p className="text-xs leading-relaxed text-gray-500">Solusi laundry modern terpercaya, cepat, dan higienis untuk kebutuhan harian Anda.</p>
          </div>

          {/* Layanan */}
          <div>
            <h3 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">Layanan</h3>
            <ul className="space-y-2 text-xs">
              {SERVICES.map((item, index) => (
                <li key={index}>
                  <a href="#" className="hover:text-white transition-colors duration-200">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Informasi */}
          <div>
            <h3 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">Informasi</h3>
            <ul className="space-y-2 text-xs">
              {INFO_LINKS.map((item, index) => (
                <li key={index}>
                  <a href="#" className="hover:text-white transition-colors duration-200">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kontak (Compact) */}
          <div>
            <h3 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">Hubungi Kami</h3>
            <div className="space-y-2 text-xs">
              <p>Jl. Ringroad Selatan, Bantul, DIY</p>
              <p className="hover:text-white cursor-pointer transition-colors">+62 812 3456 7890</p>
              <p className="hover:text-white cursor-pointer transition-colors">support@milanolaundry.id</p>
            </div>
          </div>
        </div>

        {/* --- BOTTOM BAR (Layout Adjusted) --- */}
        <div className="border-t border-gray-800 pt-6 relative flex flex-col md:flex-row items-center justify-between">
          {/* KIRI: Legal Links */}
          <div className="flex gap-4 mb-2 md:mb-0 z-10">
            <a href="#" className="text-xs text-gray-500 hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-xs text-gray-500 hover:text-white transition-colors">
              Terms of Service
            </a>
          </div>

          {/* TENGAH: Copyright (Absolute Center pada Desktop) */}
          <div className="md:absolute md:left-1/2 md:-translate-x-1/2 text-center mb-2 md:mb-0">
            <p className="text-xs text-gray-600">
              &copy; 2025 <span className="text-gray-400 font-medium">Wadiddrrhmn</span>. All rights reserved.
            </p>
          </div>

          {/* KANAN: Social Icons */}
          <div className="flex gap-4 z-10">
            <a href="#" className="text-gray-500 hover:text-white transition-colors">
              <i className="fab fa-instagram"></i>
            </a>
            <a href="#" className="text-gray-500 hover:text-white transition-colors">
              <i className="fab fa-facebook"></i>
            </a>
            <a href="#" className="text-gray-500 hover:text-white transition-colors">
              <i className="fab fa-twitter"></i>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
