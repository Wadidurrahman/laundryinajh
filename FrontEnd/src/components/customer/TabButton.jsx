import React from "react";

export default function TabButton({ isActive, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`relative flex-1 sm:flex-none group flex items-center justify-center gap-2.5 py-3 px-5 text-sm font-bold transition-all duration-200 rounded-t-xl ml-1 first:ml-0
        ${
          isActive
            ? "bg-white text-blue-600 shadow-[0_-2px_5px_rgba(0,0,0,0.02)]" // Style Aktif
            : "bg-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100/60" // Style Tidak Aktif
        }`}
    >
      <i className={`${icon} text-lg transition-transform ${isActive ? "scale-110" : "group-hover:scale-110"}`}></i>
      <span>{label}</span>
      {isActive && <span className="absolute top-0 inset-x-0 h-[3px] bg-blue-600 rounded-full"></span>}
    </button>
  );
}
