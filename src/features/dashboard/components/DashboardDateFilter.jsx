import React from "react";
import { RefreshCw, Calendar, Clock } from "lucide-react";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { cn } from "@/utils/cn";

export function DashboardDateFilter({
  dateRange,
  onChange,
  onRefresh,
  isRefreshing = false,
  className,
}) {
  const presets = [
    { label: "Today", value: "today", days: 1 },
    { label: "7 Days", value: "7d", days: 7 },
    { label: "30 Days", value: "30d", days: 30 },
    { label: "This Month", value: "month", days: 0 },
    { label: "90 Days", value: "90d", days: 90 },
  ];

  const handlePresetSelect = (preset) => {
    const end = new Date();
    let start = new Date();

    if (preset.value === "today") {
      start = new Date();
    } else if (preset.value === "month") {
      start = new Date(end.getFullYear(), end.getMonth(), 1);
    } else {
      start.setDate(start.getDate() - preset.days);
    }

    onChange({
      preset: preset.value,
      startDate: start.toISOString().split("T")[0],
      endDate: end.toISOString().split("T")[0],
    });
  };

  const handleCustomRangeChange = ({ startDate, endDate }) => {
    onChange({
      preset: "custom",
      startDate,
      endDate,
    });
  };

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 shadow-md select-none",
        className
      )}
    >
      {/* Preset Pills */}
      <div className="flex items-center gap-1 overflow-x-auto py-0.5">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 hidden sm:inline-block">
          Timeframe:
        </span>
        {presets.map((p) => {
          const isActive = dateRange?.preset === p.value;
          return (
            <button
              key={p.value}
              type="button"
              onClick={() => handlePresetSelect(p)}
              className={cn(
                "px-2.5 py-1 text-xs font-semibold rounded-lg transition-all whitespace-nowrap",
                isActive
                  ? "bg-brand-500 text-slate-950 font-bold shadow-sm"
                  : "text-slate-400 hover:text-white hover:bg-slate-850"
              )}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Date Range Picker & Refresh Button */}
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <div className="w-full sm:w-60">
          <DateRangePicker
            startDate={dateRange?.startDate}
            endDate={dateRange?.endDate}
            onChange={handleCustomRangeChange}
            size="sm"
            placeholder="Custom range..."
          />
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh operational metrics"
          className={cn(
            "p-2 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-750 transition-colors shrink-0",
            isRefreshing && "opacity-60 cursor-not-allowed"
          )}
        >
          <RefreshCw
            className={cn("w-3.5 h-3.5", isRefreshing && "animate-spin text-brand-400")}
          />
        </button>
      </div>
    </div>
  );
}

export default DashboardDateFilter;
