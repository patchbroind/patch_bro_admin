import React from "react";
import { cn } from "./cn";
import { Check, Minus } from "lucide-react";

export const Checkbox = React.forwardRef(
  (
    {
      className,
      checked = false,
      indeterminate = false,
      onChange,
      disabled = false,
      label,
      description,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? `checkbox-${label.replace(/\s+/g, "-").toLowerCase()}` : undefined);

    const handleKeyDown = (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!disabled) {
          onChange?.(!checked);
        }
      }
    };

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "inline-flex items-start gap-2.5 cursor-pointer select-none text-slate-200 text-xs",
          disabled && "opacity-50 cursor-not-allowed",
          className
        )}
      >
        <div className="relative flex items-center justify-center mt-0.5">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={(e) => onChange?.(e.target.checked)}
            className="sr-only"
            {...props}
          />
          <div
            tabIndex={disabled ? -1 : 0}
            onKeyDown={handleKeyDown}
            className={cn(
              "w-4 h-4 rounded border flex items-center justify-center transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50",
              checked || indeterminate
                ? "bg-brand-500 border-brand-500 text-slate-950 font-bold"
                : "bg-slate-900 border-slate-700 hover:border-slate-600"
            )}
          >
            {checked && <Check className="w-3 h-3 stroke-[3]" />}
            {indeterminate && !checked && <Minus className="w-3 h-3 stroke-[3]" />}
          </div>
        </div>
        {(label || description) && (
          <div className="flex flex-col">
            {label && <span className="font-medium text-slate-200 leading-tight">{label}</span>}
            {description && <span className="text-[11px] text-slate-500 mt-0.5">{description}</span>}
          </div>
        )}
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";
export default Checkbox;
