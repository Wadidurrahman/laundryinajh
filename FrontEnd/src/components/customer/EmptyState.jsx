import React from "react";

export default function EmptyState({ icon, text, iconColor = "text-gray-300" }) {
  return (
    <div className="text-center py-16">
      <i className={`${icon} text-5xl ${iconColor} mb-4`}></i>
      <p className="text-gray-500 font-medium">{text}</p>
    </div>
  );
}
