import React, { useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import AuthService from "../utils/authService";
import UserDropdown from "../components/common/UserDropdown";

const driverMenus = [
  { name: "Dashboard", path: "/driver", icon: "fas fa-clipboard-list" },
  { name: "Riwayat Penjemputan", path: "/driver/history", icon: "fas fa-history" },
];

export default function DriverLayout() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const { user } = AuthService.init();

  const isActive = (path) => {
    if (path === "/driver" && location.pathname === "/driver") return true;
    return path !== "/driver" && location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex">
      <aside className={`bg-white border-r border-gray-200 fixed h-full z-30 transition-all duration-300 ${isSidebarOpen ? "w-64" : "w-20"}`}>
        <div className="h-16 flex items-center justify-center border-b border-gray-200">
          <div className="flex items-center gap-2 transition-all duration-300">
            <i className="fas fa-truck-fast text-blue-600 text-2xl"></i>
            <span className={`text-xl font-bold text-gray-900 tracking-tight overflow-hidden whitespace-nowrap transition-all duration-300 ${isSidebarOpen ? "w-auto opacity-100" : "w-0 opacity-0"}`}>
              Milano<span className="text-blue-600">Driver</span>
            </span>
          </div>
        </div>
        <nav className="p-3 space-y-1 mt-2">
          {driverMenus.map((menu) => (
            <Link
              key={menu.path}
              to={menu.path}
              className={`flex items-center px-3 py-3 rounded-xl transition-all duration-200 group ${isActive(menu.path) ? "bg-blue-50 text-blue-600 font-semibold" : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"}`}
              title={!isSidebarOpen ? menu.name : ""}
            >
              <i className={`${menu.icon} ${isSidebarOpen ? "mr-3" : "mx-auto text-lg"} transition-all ${isActive(menu.path) ? "text-blue-600" : "text-gray-400 group-hover:text-gray-600"}`}></i>
              <span className={`truncate transition-all duration-300 ${isSidebarOpen ? "w-auto opacity-100" : "w-0 opacity-0"}`}>{menu.name}</span>
            </Link>
          ))}
        </nav>
      </aside>

      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isSidebarOpen ? "ml-64" : "ml-20"}`}>
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none">
            <i className={`fas ${isSidebarOpen ? "fa-indent" : "fa-outdent"} text-lg`}></i>
          </button>

          <div>
            <UserDropdown user={user} />
          </div>
        </header>

        <main className="p-6 sm:p-8 flex-1 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
