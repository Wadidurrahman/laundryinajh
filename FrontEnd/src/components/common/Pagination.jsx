import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Pagination = ({ totalItems, itemsPerPage, currentPage, onPageChange, onItemsPerPageChange }) => {
  const safeTotalItems = totalItems || 0;
  const safeItemsPerPage = itemsPerPage || 1;

  const totalPages = Math.max(0, Math.ceil(safeTotalItems / safeItemsPerPage));

  const startItem = safeTotalItems === 0 ? 0 : (currentPage - 1) * safeItemsPerPage + 1;
  const endItem = Math.min(currentPage * safeItemsPerPage, safeTotalItems);

  if (safeTotalItems === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between py-4 px-6 border-t border-slate-200 bg-slate-50 rounded-b-lg gap-4">
      <div className="flex items-center gap-4 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <span>Tampilkan</span>
          <select
            value={safeItemsPerPage}
            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
            className="border border-slate-300 rounded-md text-xs py-1.5 px-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white outline-none cursor-pointer transition-shadow"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
          <span>baris</span>
        </div>
        <span className="text-slate-400">|</span>
        <span>
          {startItem}-{endItem} dari <strong>{safeTotalItems}</strong> data
        </span>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1 px-1">
          {[...Array(totalPages)].map((_, idx) => {
            const page = idx + 1;

            if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
              return (
                <button
                  key={page}
                  onClick={() => onPageChange(page)}
                  className={`
                    min-w-[32px] h-8 flex items-center justify-center rounded-md text-xs font-medium transition-all
                    ${currentPage === page ? "bg-blue-600 text-white shadow-md border border-blue-600" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-slate-300"}
                  `}
                >
                  {page}
                </button>
              );
            } else if ((page === currentPage - 2 && page > 1) || (page === currentPage + 2 && page < totalPages)) {
              return (
                <span key={page} className="text-slate-400 px-1 text-xs">
                  ...
                </span>
              );
            }
            return null;
          })}
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
