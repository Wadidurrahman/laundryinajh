import React, { useState, useRef, useEffect } from "react";
import AuthService from "../../utils/authService";

export default function UserDropdown({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    setIsLoggingOut(true);
    setIsOpen(false);

    setTimeout(() => {
      AuthService.logout();
      window.location.href = "/";
    }, 100);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isLoggingOut) {
    return (
      <div className="h-10 w-10 bg-gray-50 rounded-full flex items-center justify-center animate-pulse">
        <i className="fas fa-circle-notch fa-spin text-gray-400"></i>
      </div>
    );
  }

  const roleBadge = {
    admin: "bg-purple-100 text-purple-700",
    customer: "bg-blue-100 text-blue-700",
    driver: "bg-orange-100 text-orange-700",
  };

  const userRole = user?.role || "";
  const badgeClass = roleBadge[userRole] || "bg-gray-100 text-gray-700";
  const initial = user?.name?.[0]?.toUpperCase() || user?.username?.[0]?.toUpperCase() || "U";

  return (
    <div className="relative z-50" ref={dropdownRef}>
      <button onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-3 p-1 rounded-xl hover:bg-gray-100 transition-all focus:outline-none focus:ring-2 focus:ring-blue-100">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-bold text-gray-900 leading-tight">{user?.name || user?.username}</p>
          <p className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${userRole === "admin" ? "text-purple-600" : "text-blue-600"}`}>{userRole}</p>
        </div>
        <div className="h-10 w-10 bg-white border-2 border-gray-200/50 shadow-sm rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">{initial}</div>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fade-in-up origin-top-right">
          <div className="p-5 bg-gray-50/50 border-b border-gray-100">
            <h5 className="text-lg font-bold text-gray-900 truncate">{user?.name || "Pengguna"}</h5>
            <span className={`inline-flex items-center px-2.5 py-0.5 mt-2 rounded-full text-xs font-bold uppercase tracking-wide ${badgeClass}`}>{userRole}</span>
            <div className="flex items-center gap-2 mt-3 text-sm text-gray-500 bg-white p-2 rounded-lg border border-gray-100">
              <i className="far fa-envelope text-gray-400"></i>
              <span className="truncate">{user?.email || "Email tidak tersedia"}</span>
            </div>
          </div>

          <div className="p-2">
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl transition-all active:scale-95">
              <i className="fas fa-power-off"></i>
              Keluar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
