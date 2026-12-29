import React from "react";
import { cn } from "./cn";

export const Switch = React.forwardRef(
  (
    {
      checked = false,
      onChange,
      label,
      description,
      size = "md", // sm, md
      disabled = false,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? `switch-${label.replace(/\s+/g, "-").toLowerCase()}` : undefined);

    const sizeStyles = {
      sm: {
        track: "w-8 h-4",
        thumb: "w-3 h-3 top-[2px] left-[2px]",
        translate: "peer-checked:translate-x-4",
      },
      md: {
        track: "w-10 h-5",
        thumb: "w-4 h-4 top-[2px] left-[2px]",
        translate: "peer-checked:translate-x-5",
      },
    };

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "inline-flex items-start gap-3 cursor-pointer select-none",
          disabled && "opacity-50 cursor-not-allowed",
          className
        )}
      >
        <div className="relative inline-flex items-center shrink-0 mt-0.5">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={checked}
            onChange={(e) => !disabled && onChange?.(e.target.checked)}
            disabled={disabled}
            className="sr-only peer"
            {...props}
          />
          <div
            className={cn(
              "bg-slate-800 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500/50 peer-checked:bg-brand-500",
              sizeStyles[size].track
            )}
          />
          <div
            className={cn(
              "absolute bg-white rounded-full transition-transform duration-200 pointer-events-none shadow-sm",
              sizeStyles[size].thumb,
              sizeStyles[size].translate
            )}
          />
        </div>
        {(label || description) && (
          <div className="flex flex-col">
            {label && <span className="text-xs font-semibold text-slate-200 leading-tight">{label}</span>}
            {description && <span className="text-[11px] text-slate-400 mt-0.5">{description}</span>}
          </div>
        )}
      </label>
    );
  }
);

Switch.displayName = "Switch";
export default Switch;
