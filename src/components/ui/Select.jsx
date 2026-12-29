import React from "react";
import { cn } from "./cn";
import { ChevronDown } from "lucide-react";

export const Select = React.forwardRef(
  (
    {
      className,
      options = [],
      placeholder = "Select option...",
      size = "md", // sm, md, lg
      error,
      disabled = false,
      children,
      ...props
    },
    ref
  ) => {
    const sizeStyles = {
      sm: "h-8 pl-2.5 pr-8 text-xs",
      md: "h-9 pl-3 pr-8 text-xs",
      lg: "h-11 pl-4 pr-10 text-sm",
    };

    return (
      <div className="relative w-full">
        <select
          ref={ref}
          disabled={disabled}
          className={cn(
            "w-full appearance-none rounded-lg border bg-slate-900/90 text-slate-100 transition-all duration-150 outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
            error
              ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/20"
              : "border-slate-800 focus:border-brand-500 focus:ring-brand-500/20",
            sizeStyles[size],
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled className="bg-slate-900 text-slate-500">
              {placeholder}
            </option>
          )}
          {children
            ? children
            : options.map((opt) => (
                <option
                  key={opt.value ?? opt.id ?? opt}
                  value={opt.value ?? opt.id ?? opt}
                  className="bg-slate-900 text-slate-200 py-1"
                >
                  {opt.label ?? opt.name ?? opt}
                </option>
              ))}
        </select>
        <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-slate-400">
          <ChevronDown className="w-4 h-4" />
        </div>
        {error && typeof error === "string" && (
          <p className="mt-1 text-[11px] font-medium text-rose-400">{error}</p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";
export default Select;
