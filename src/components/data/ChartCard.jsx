import React, { forwardRef } from "react";
import { cn } from "../ui/cn";
import { Skeleton } from "../ui/Skeleton";

export const ChartCard = forwardRef(
  (
    {
      title,
      subtitle,
      headerAction,
      timeframe,
      onTimeframeChange,
      timeframeOptions = ["7d", "30d", "90d"],
      loading = false,
      children,
      footer,
      minHeight = "min-h-[260px]",
      className,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl flex flex-col justify-between overflow-hidden",
          className
        )}
        {...props}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800/80">
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">{title}</h3>
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-2">
            {timeframeOptions && onTimeframeChange && (
              <div className="inline-flex rounded-lg bg-slate-950 p-0.5 border border-slate-800">
                {timeframeOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onTimeframeChange(opt)}
                    className={cn(
                      "px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all select-none",
                      timeframe === opt
                        ? "bg-brand-500 text-slate-950 shadow-sm"
                        : "text-slate-400 hover:text-white"
                    )}
                  >
                    {opt.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
            {headerAction && <div>{headerAction}</div>}
          </div>
        </div>

        {/* Content / Chart Canvas */}
        <div className={cn("flex-1 w-full relative", minHeight)}>
          {loading ? (
            <div className="absolute inset-0 flex flex-col justify-end p-4 space-y-2">
              <Skeleton className="h-full w-full rounded-lg" />
            </div>
          ) : (
            children
          )}
        </div>

        {/* Footer */}
        {footer && (
          <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400 flex items-center justify-between">
            {footer}
          </div>
        )}
      </div>
    );
  }
);

ChartCard.displayName = "ChartCard";
export default ChartCard;
