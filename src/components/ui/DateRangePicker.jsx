import React, { useState, useRef, useEffect } from "react";
import { cn } from "./cn";
import { Calendar, ChevronDown, X } from "lucide-react";

export const DateRangePicker = React.forwardRef(
  (
    {
      startDate,
      endDate,
      onChange,
      placeholder = "Select date range...",
      className,
      disabled = false,
      size = "md",
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [localStart, setLocalStart] = useState(startDate || "");
    const [localEnd, setLocalEnd] = useState(endDate || "");
    const containerRef = useRef(null);

    useEffect(() => {
      setLocalStart(startDate || "");
      setLocalEnd(endDate || "");
    }, [startDate, endDate]);

    useEffect(() => {
      const handleClickOutside = (e) => {
        if (containerRef.current && !containerRef.current.contains(e.target)) {
          setIsOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const applyRange = (start, end) => {
      onChange?.({ startDate: start, endDate: end });
      setIsOpen(false);
    };

    const handlePreset = (days) => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - days);
      const startStr = start.toISOString().split("T")[0];
      const endStr = end.toISOString().split("T")[0];
      setLocalStart(startStr);
      setLocalEnd(endStr);
      applyRange(startStr, endStr);
    };

    const clearRange = (e) => {
      e.stopPropagation();
      setLocalStart("");
      setLocalEnd("");
      onChange?.({ startDate: "", endDate: "" });
    };

    const displayText =
      startDate && endDate
        ? `${startDate} ~ ${endDate}`
        : startDate
        ? `From ${startDate}`
        : placeholder;

    return (
      <div ref={containerRef} className="relative w-full">
        <div
          ref={ref}
          tabIndex={disabled ? -1 : 0}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsOpen(!isOpen);
            }
          }}
          className={cn(
            "h-9 w-full rounded-lg border border-slate-800 bg-slate-900/90 text-slate-100 px-3 flex items-center justify-between text-xs cursor-pointer transition-all outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 select-none",
            disabled && "opacity-50 cursor-not-allowed",
            className
          )}
          {...props}
        >
          <div className="flex items-center gap-2 text-slate-300">
            <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
            <span className={cn(!startDate && "text-slate-500")}>{displayText}</span>
          </div>
          <div className="flex items-center gap-1">
            {(startDate || endDate) && !disabled && (
              <button
                type="button"
                onClick={clearRange}
                className="text-slate-500 hover:text-slate-300 p-0.5"
                aria-label="Clear range"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <ChevronDown className={cn("w-4 h-4 text-slate-500 transition-transform", isOpen && "rotate-180")} />
          </div>
        </div>

        {isOpen && (
          <div className="absolute z-50 mt-1.5 w-72 rounded-xl border border-slate-800 bg-slate-900 shadow-2xl p-3 text-xs space-y-3 right-0">
            <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800">
              <button
                type="button"
                onClick={() => handlePreset(0)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => handlePreset(7)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]"
              >
                Last 7d
              </button>
              <button
                type="button"
                onClick={() => handlePreset(30)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]"
              >
                Last 30d
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Start Date</label>
                <input
                  type="date"
                  value={localStart}
                  onChange={(e) => setLocalStart(e.target.value)}
                  className="w-full h-8 px-2 rounded border border-slate-800 bg-slate-950 text-slate-200 text-xs [color-scheme:dark] outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">End Date</label>
                <input
                  type="date"
                  value={localEnd}
                  min={localStart}
                  onChange={(e) => setLocalEnd(e.target.value)}
                  className="w-full h-8 px-2 rounded border border-slate-800 bg-slate-950 text-slate-200 text-xs [color-scheme:dark] outline-none focus:border-brand-500"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => applyRange(localStart, localEnd)}
                className="px-3 py-1.5 text-xs font-semibold bg-brand-500 hover:bg-brand-400 text-slate-950 rounded-lg shadow-sm"
              >
                Apply Range
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
);

DateRangePicker.displayName = "DateRangePicker";
export default DateRangePicker;
