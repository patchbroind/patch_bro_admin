import React, { forwardRef } from "react";
import { cn } from "../ui/cn";
import { CheckCircle2, Clock, Circle } from "lucide-react";

export const TimelineList = forwardRef(
  (
    {
      items = [], // [{ id, title, description, timestamp, icon, status: 'completed'|'active'|'pending', badge, actor }]
      className,
      ...props
    },
    ref
  ) => {
    return (
      <div ref={ref} className={cn("relative pl-6 space-y-6 select-none", className)} {...props}>
        {/* Continuous vertical line */}
        <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-slate-800" />

        {items.map((item, idx) => {
          const isCompleted = item.status === "completed";
          const isActive = item.status === "active";

          return (
            <div key={item.id || idx} className="relative group flex items-start gap-3.5">
              {/* Timeline marker icon / dot */}
              <div
                className={cn(
                  "absolute -left-6 mt-0.5 w-5 h-5 rounded-full flex items-center justify-center ring-4 ring-slate-950 transition-all z-10",
                  isCompleted
                    ? "bg-emerald-500 text-slate-950 font-bold"
                    : isActive
                    ? "bg-brand-500 text-slate-950 animate-pulse font-bold"
                    : "bg-slate-800 text-slate-500 border border-slate-700"
                )}
              >
                {item.icon ? (
                  item.icon
                ) : isCompleted ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : isActive ? (
                  <Clock className="w-3.5 h-3.5" />
                ) : (
                  <Circle className="w-2 h-2 fill-current" />
                )}
              </div>

              {/* Event content box */}
              <div className="flex-1 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3.5 hover:border-slate-700 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                  <span className="text-xs font-bold text-white tracking-tight">
                    {item.title}
                  </span>
                  {item.timestamp && (
                    <span className="text-[10px] text-slate-500 font-mono">
                      {item.timestamp}
                    </span>
                  )}
                </div>

                {item.description && (
                  <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                )}

                {(item.actor || item.badge) && (
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800/50 text-[11px] text-slate-500">
                    {item.actor && <span>By: <strong className="text-slate-300">{item.actor}</strong></span>}
                    {item.badge && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);

TimelineList.displayName = "TimelineList";
export default TimelineList;
