import React, { forwardRef } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "../ui/cn";
import { Skeleton } from "../ui/Skeleton";

export const StatCard = forwardRef(
  (
    {
      title,
      value,
      subtitle,
      icon: Icon,
      trend,
      trendDirection = "up", // up, down
      color = "brand", // brand, emerald, blue, purple, rose, amber
      loading = false,
      onClick,
      className,
      ...props
    },
    ref
  ) => {
    const colorMap = {
      brand: "bg-brand-500/10 text-brand-400 border-brand-500/20",
      emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
      rose: "bg-rose-500/10 text-rose-400 border-rose-500/20",
      amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    };

    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(
            "rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-3",
            className
          )}
          {...props}
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-9 w-9 rounded-xl" />
          </div>
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      );
    }

    return (
      <div
        ref={ref}
        tabIndex={onClick ? 0 : undefined}
        onClick={onClick}
        onKeyDown={(e) => {
          if (onClick && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onClick();
          }
        }}
        className={cn(
          "rounded-xl border border-slate-800 bg-slate-900/90 p-5 relative overflow-hidden transition-all duration-200 shadow-lg shadow-black/20 select-none",
          onClick &&
            "cursor-pointer hover:border-slate-700 hover:bg-slate-900 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50",
          className
        )}
        {...props}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              {title}
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-white font-mono">
                {value}
              </span>
              {trend && (
                <span
                  className={cn(
                    "inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded border tracking-wide",
                    trendDirection === "up"
                      ? "text-emerald-400 bg-emerald-950/60 border-emerald-800/80"
                      : "text-rose-400 bg-rose-950/60 border-rose-800/80"
                  )}
                >
                  {trendDirection === "up" ? (
                    <ArrowUpRight className="w-3 h-3 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 mr-0.5" />
                  )}
                  {trend}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-[11px] text-slate-400 line-clamp-1">{subtitle}</p>
            )}
          </div>

          {Icon && (
            <div
              className={cn(
                "p-2.5 rounded-xl border shrink-0 shadow-sm",
                colorMap[color] || colorMap.brand
              )}
            >
              <Icon className="w-5 h-5" />
            </div>
          )}
        </div>
      </div>
    );
  }
);

StatCard.displayName = "StatCard";
export default StatCard;
