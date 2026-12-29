import React from "react";
import { cn } from "./cn";
import { Calendar as CalendarIcon } from "lucide-react";

export const DatePicker = React.forwardRef(
  (
    {
      value,
      onChange,
      placeholder = "YYYY-MM-DD",
      className,
      disabled = false,
      error,
      min,
      max,
      size = "md",
      ...props
    },
    ref
  ) => {
    const sizeStyles = {
      sm: "h-8 px-2.5 text-xs",
      md: "h-9 px-3 text-xs",
      lg: "h-11 px-4 text-sm",
    };

    return (
      <div className="relative w-full">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
          <CalendarIcon className="w-4 h-4" />
        </div>
        <input
          ref={ref}
          type="date"
          value={value || ""}
          min={min}
          max={max}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "w-full pl-9 pr-3 rounded-lg border bg-slate-900/90 text-slate-100 placeholder:text-slate-500 transition-all outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed [color-scheme:dark]",
            error
              ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/20"
              : "border-slate-800 focus:border-brand-500 focus:ring-brand-500/20",
            sizeStyles[size],
            className
          )}
          {...props}
        />
        {error && typeof error === "string" && (
          <p className="mt-1 text-[11px] font-medium text-rose-400">{error}</p>
        )}
      </div>
    );
  }
);

DatePicker.displayName = "DatePicker";
export default DatePicker;
