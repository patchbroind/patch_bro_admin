import React from "react";
import { formatCurrency } from "@/lib/formatters";
import { Layers, Users } from "lucide-react";

export function CategoryCard({ category }) {
  return (
    <div className="glass-card p-5 border-slate-800 space-y-3">
      <div className="flex items-center justify-between">
        <div className="w-9 h-9 rounded-lg bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-400">
          <Layers className="w-5 h-5" />
        </div>
        <span className="text-xs font-mono font-bold text-slate-300">
          Min {formatCurrency(category.base_rate)}
        </span>
      </div>
      <div>
        <h4 className="text-sm font-bold text-white">{category.name}</h4>
        <p className="text-xs text-slate-400 mt-0.5">{category.description}</p>
      </div>
      <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1.5 text-xs text-slate-400">
        <Users className="w-3.5 h-3.5 text-slate-500" />
        <span>{category.active_workers} Active Technicians</span>
      </div>
    </div>
  );
}
export default CategoryCard;
