import React from "react";

export const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${
      active 
        ? "bg-background text-primary shadow-sm" 
        : "text-secondary hover:bg-background hover:text-foreground"
    }`}
  >
    <Icon className="w-5 h-5" />
    {label}
  </button>
);
