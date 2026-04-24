import React from "react";

export const StatCard = ({ icon: Icon, label, value, sub, subColor, valueColor = "text-foreground" }: any) => (
  <div className="bg-surface p-8 rounded-3xl border border-border shadow-md">
    <p className="text-secondary font-bold text-sm mb-4 uppercase tracking-wider">{label}</p>
    <p className={`text-4xl font-extrabold tracking-tighter ${valueColor}`}>{value}</p>
    <p className={`mt-2 text-xs font-bold ${subColor}`}>{sub}</p>
  </div>
);
