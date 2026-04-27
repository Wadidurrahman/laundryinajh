import React from "react";
import UserDropdown from "../../../../components/common/UserDropdown";

export default function CustomerPageHeader({ user }) {
  return (
    <header className="h-16 bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <div className="flex items-center gap-2 transition-all hover:opacity-80">
          <i className="fas fa-tshirt text-blue-600 text-2xl"></i>
          <span className="text-xl font-bold text-gray-900 tracking-tight">
            Milano<span className="text-blue-600">Laundry</span>
          </span>
        </div>

        <div>
          <UserDropdown user={user} />
        </div>
      </div>
    </header>
  );
}
