import React from "react";
import { cn } from "./cn";

export const Textarea = React.forwardRef(
  (
    {
      className,
      rows = 3,
      size = "md", // sm, md, lg
      variant = "default", // default, filled, error
      error,
      maxLength,
      value,
      disabled = false,
      ...props
    },
    ref
  ) => {
    const sizeStyles = {
      sm: "p-2 text-xs",
      md: "p-3 text-xs leading-relaxed",
      lg: "p-4 text-sm leading-relaxed",
    };

    const variantStyles = {
      default:
        "bg-slate-900/90 border-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:ring-brand-500/20",
      filled:
        "bg-slate-950 border-slate-800/80 text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:ring-brand-500/20",
      error:
        "bg-slate-900/90 border-rose-500/80 text-slate-100 placeholder:text-slate-500 focus:border-rose-500 focus:ring-rose-500/20",
    };

    const activeVariant = error ? "error" : variant;
    const currentLength = typeof value === "string" ? value.length : undefined;

    return (
      <div className="relative w-full">
        <textarea
          ref={ref}
          rows={rows}
          maxLength={maxLength}
          value={value}
          disabled={disabled}
          className={cn(
            "w-full rounded-lg border transition-all duration-150 outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed resize-y",
            sizeStyles[size],
            variantStyles[activeVariant],
            className
          )}
          {...props}
        />
        <div className="flex items-center justify-between mt-1 text-[11px]">
          {error && typeof error === "string" ? (
            <p className="font-medium text-rose-400">{error}</p>
          ) : (
            <span />
          )}
          {maxLength && (
            <span className="text-slate-500 font-mono ml-auto">
              {currentLength ?? 0}/{maxLength}
            </span>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
export default Textarea;
