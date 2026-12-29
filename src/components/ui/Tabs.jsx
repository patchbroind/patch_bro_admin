import React, { forwardRef } from "react";
import { cn } from "./cn";

export const Tabs = forwardRef(
  (
    {
      tabs = [],
      activeTab,
      onChange,
      variant = "line", // line, pills, enclosed
      size = "md", // sm, md
      className,
      ...props
    },
    ref
  ) => {
    const handleKeyDown = (e, index) => {
      let nextIndex = null;
      if (e.key === "ArrowRight") {
        nextIndex = (index + 1) % tabs.length;
      } else if (e.key === "ArrowLeft") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (e.key === "Home") {
        nextIndex = 0;
      } else if (e.key === "End") {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null) {
        e.preventDefault();
        const nextTab = tabs[nextIndex];
        if (nextTab && !nextTab.disabled) {
          onChange?.(nextTab.id);
        }
      }
    };

    const variantContainerStyles = {
      line: "border-b border-slate-800 gap-1",
      pills: "p-1 bg-slate-900/80 border border-slate-800 rounded-xl gap-1 inline-flex",
      enclosed: "p-1 bg-slate-950 border border-slate-800/80 rounded-lg gap-1",
    };

    const sizeStyles = {
      sm: "px-3 py-1.5 text-xs",
      md: "px-4 py-2 text-xs font-semibold",
    };

    return (
      <div
        ref={ref}
        role="tablist"
        className={cn("flex items-center select-none", variantContainerStyles[variant], className)}
        {...props}
      >
        {tabs.map((tab, idx) => {
          const isActive = activeTab === tab.id;
          const isItemDisabled = tab.disabled;

          let tabStyles = "";
          if (variant === "line") {
            tabStyles = cn(
              "border-b-2 -mb-px transition-colors",
              isActive
                ? "border-brand-500 text-brand-400 font-bold bg-brand-500/5"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700"
            );
          } else if (variant === "pills") {
            tabStyles = cn(
              "rounded-lg transition-all",
              isActive
                ? "bg-brand-500 text-slate-950 font-bold shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            );
          } else if (variant === "enclosed") {
            tabStyles = cn(
              "rounded-md transition-all",
              isActive
                ? "bg-slate-800 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            );
          }

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              disabled={isItemDisabled}
              onClick={() => !isItemDisabled && onChange?.(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                "inline-flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 disabled:opacity-50 disabled:cursor-not-allowed",
                sizeStyles[size],
                tabStyles
              )}
            >
              {tab.icon && <span className="w-3.5 h-3.5 shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={cn(
                    "px-1.5 py-0.2 text-[10px] rounded-full font-bold",
                    isActive
                      ? variant === "pills"
                        ? "bg-slate-950/20 text-slate-950"
                        : "bg-brand-500/20 text-brand-300"
                      : "bg-slate-800 text-slate-400"
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }
);

Tabs.displayName = "Tabs";
export default Tabs;
