import React, { forwardRef } from "react";
import { cn } from "./cn";
import { FolderOpen } from "lucide-react";

export const EmptyState = forwardRef(
  (
    {
      icon: Icon = FolderOpen,
      title = "No records found",
      description = "No matching operational records meet your current filter criteria.",
      action,
      compact = false,
      className,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-slate-800/90 bg-slate-950/40 select-none",
          compact ? "p-6" : "p-12",
          className
        )}
        {...props}
      >
        <div
          className={cn(
            "rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mb-3 shadow-inner",
            compact ? "w-10 h-10" : "w-14 h-14"
          )}
        >
          <Icon className={compact ? "w-5 h-5" : "w-7 h-7"} />
        </div>
        <h4 className="text-sm font-bold text-white tracking-tight">{title}</h4>
        {description && (
          <p className="text-xs text-slate-400 mt-1 max-w-sm leading-relaxed">{description}</p>
        )}
        {action && <div className="mt-4">{action}</div>}
      </div>
    );
  }
);

EmptyState.displayName = "EmptyState";
export default EmptyState;
