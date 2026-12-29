import React from "react";
import { Download } from "lucide-react";
import { cn } from "@/utils/cn";
import { exportToCsv } from "@/lib/exports";

export function ExportButton({ data = [], columns = [], filename = "export", className }) {
  const handleExport = () => {
    if (!data.length) return;
    exportToCsv(data, filename, columns);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      className={cn(
        "px-3 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 select-none",
        className
      )}
    >
      <Download className="w-3.5 h-3.5" />
      <span>Export CSV</span>
    </button>
  );
}
export default ExportButton;
