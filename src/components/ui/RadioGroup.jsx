import React from "react";
import { cn } from "./cn";

export const RadioGroup = React.forwardRef(
  (
    {
      options = [],
      value,
      onChange,
      name,
      orientation = "vertical", // vertical, horizontal
      disabled = false,
      className,
      error,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        role="radiogroup"
        className={cn(
          "flex",
          orientation === "vertical" ? "flex-col gap-2.5" : "flex-row flex-wrap gap-4",
          className
        )}
        {...props}
      >
        {options.map((opt) => {
          const optValue = opt.value ?? opt.id ?? opt;
          const isSelected = value === optValue;
          const isItemDisabled = disabled || opt.disabled;
          const inputId = `${name || "rg"}-${optValue}`;

          return (
            <label
              key={optValue}
              htmlFor={inputId}
              className={cn(
                "inline-flex items-start gap-2.5 cursor-pointer select-none text-xs",
                isItemDisabled && "opacity-50 cursor-not-allowed"
              )}
            >
              <div className="relative flex items-center justify-center mt-0.5">
                <input
                  id={inputId}
                  type="radio"
                  name={name}
                  value={optValue}
                  checked={isSelected}
                  disabled={isItemDisabled}
                  onChange={() => !isItemDisabled && onChange?.(optValue)}
                  className="sr-only peer"
                />
                <div
                  className={cn(
                    "w-4 h-4 rounded-full border transition-all flex items-center justify-center outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500/50",
                    isSelected
                      ? "border-brand-500 bg-brand-500"
                      : "border-slate-700 bg-slate-900 hover:border-slate-600"
                  )}
                >
                  {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                </div>
              </div>
              <div className="flex flex-col">
                <span className={cn("font-medium leading-tight", isSelected ? "text-white" : "text-slate-300")}>
                  {opt.label ?? opt.name ?? opt}
                </span>
                {opt.description && (
                  <span className="text-[11px] text-slate-500 mt-0.5">{opt.description}</span>
                )}
              </div>
            </label>
          );
        })}
        {error && typeof error === "string" && (
          <p className="mt-1 text-[11px] font-medium text-rose-400">{error}</p>
        )}
      </div>
    );
  }
);

RadioGroup.displayName = "RadioGroup";
export default RadioGroup;
