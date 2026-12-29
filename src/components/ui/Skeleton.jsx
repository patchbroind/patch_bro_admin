import React, { forwardRef } from "react";
import { cn } from "./cn";

export const Skeleton = forwardRef(
  ({ variant = "default", className, ...props }, ref) => {
    const variantStyles = {
      default: "rounded-md",
      circle: "rounded-full",
      card: "rounded-xl border border-slate-800/80",
    };

    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn(
          "animate-pulse bg-slate-800/70 relative overflow-hidden after:absolute after:inset-0 after:-translate-x-full after:animate-[shimmer_1.6s_infinite] after:bg-gradient-to-r after:from-transparent after:via-slate-700/20 after:to-transparent",
          variantStyles[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Skeleton.displayName = "Skeleton";

export function TableSkeleton({ rows = 6, cols = 5, hasCheckbox = false, hasActions = true }) {
  return (
    <div className="w-full space-y-3 p-1">
      {/* Table Toolbar Shimmer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800/80">
        <Skeleton className="h-9 w-64 rounded-lg" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-24 rounded-lg" />
          <Skeleton className="h-8 w-28 rounded-lg" />
        </div>
      </div>

      {/* Table Rows Shimmer */}
      <div className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/40">
        <div className="h-10 bg-slate-900/80 border-b border-slate-800/80 flex items-center px-4 gap-4">
          {hasCheckbox && <Skeleton className="w-4 h-4 rounded" />}
          {Array.from({ length: cols }).map((_, idx) => (
            <Skeleton key={idx} className="h-3.5 flex-1 max-w-[140px] rounded" />
          ))}
          {hasActions && <Skeleton className="w-16 h-3.5 ml-auto rounded" />}
        </div>

        <div className="divide-y divide-slate-800/60">
          {Array.from({ length: rows }).map((_, rIdx) => (
            <div key={rIdx} className="h-14 flex items-center px-4 gap-4">
              {hasCheckbox && <Skeleton className="w-4 h-4 rounded" />}
              {Array.from({ length: cols }).map((_, cIdx) => (
                <div key={cIdx} className="flex-1 space-y-1.5">
                  <Skeleton
                    className={cn(
                      "h-3.5 rounded",
                      cIdx === 0 ? "w-3/4" : cIdx === 1 ? "w-1/2" : "w-2/3"
                    )}
                  />
                  {cIdx === 0 && <Skeleton className="h-2.5 w-1/3 rounded" />}
                </div>
              ))}
              {hasActions && (
                <div className="flex items-center gap-1.5 ml-auto">
                  <Skeleton className="w-7 h-7 rounded-lg" />
                  <Skeleton className="w-7 h-7 rounded-lg" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Table Footer Shimmer */}
      <div className="flex items-center justify-between pt-1">
        <Skeleton className="h-3.5 w-32 rounded" />
        <Skeleton className="h-8 w-48 rounded-lg" />
      </div>
    </div>
  );
}

export function StatsSkeleton({ count = 4 }) {
  return (
    <div
      className={cn(
        "grid gap-4",
        count === 2
          ? "grid-cols-1 sm:grid-cols-2"
          : count === 3
          ? "grid-cols-1 sm:grid-cols-3"
          : count === 4
          ? "grid-cols-2 sm:grid-cols-4"
          : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass-card p-4 border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-20 rounded" />
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
          <Skeleton className="h-6 w-24 rounded" />
          <Skeleton className="h-2.5 w-16 rounded" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ className }) {
  return (
    <div className={cn("glass-card p-6 border-slate-800 space-y-4", className)}>
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <Skeleton className="h-4 w-40 rounded" />
        <Skeleton className="h-4 w-16 rounded-full" />
      </div>
      <div className="space-y-2.5">
        <Skeleton className="h-3.5 w-full rounded" />
        <Skeleton className="h-3.5 w-5/6 rounded" />
        <Skeleton className="h-3.5 w-4/6 rounded" />
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header Shimmer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-4 w-32 rounded" />
          </div>
          <Skeleton className="h-8 w-64 rounded-lg" />
          <Skeleton className="h-3.5 w-48 rounded" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
      </div>

      {/* KPI Stats Row */}
      <StatsSkeleton count={4} />

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <CardSkeleton className="h-64" />
          <CardSkeleton className="h-72" />
        </div>
        <div className="space-y-6">
          <CardSkeleton className="h-52" />
          <CardSkeleton className="h-60" />
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-28 rounded-full" />
          <Skeleton className="h-7 w-56 rounded-lg" />
          <Skeleton className="h-3.5 w-72 rounded" />
        </div>
        <Skeleton className="h-9 w-36 rounded-lg" />
      </div>

      {/* Stats Bar */}
      <StatsSkeleton count={4} />

      {/* Table Canvas */}
      <TableSkeleton rows={7} cols={5} />
    </div>
  );
}

export default Skeleton;
