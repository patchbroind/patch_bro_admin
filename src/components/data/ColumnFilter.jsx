import React from "react";
import { Filter } from "lucide-react";
import { cn } from "@/utils/cn";

export function ColumnFilter({ label, options = [], value, onChange, className }) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-medium text-slate-200 focus:outline-none focus:border-brand-500"
      >
        {label && <option value="ALL">All {label}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
export default ColumnFilter;
