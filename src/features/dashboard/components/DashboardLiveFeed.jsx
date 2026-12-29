import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  CreditCard,
  Radio,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { StatusChip } from "@/components/ui/StatusChip";
import { formatCurrency, formatRelativeTime } from "@/lib/formatters";
import { cn } from "@/utils/cn";

export function DashboardLiveFeed({ events = [], className }) {
  const [filter, setFilter] = useState("all"); // all, job, payment

  const filteredEvents = events.filter((item) => {
    if (filter === "all") return true;
    return item.type === filter;
  });

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-800 bg-slate-900/90 shadow-xl overflow-hidden flex flex-col justify-between select-none",
        className
      )}
    >
      {/* Header with Live Pulsing Dot and Filter Tabs */}
      <div className="p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping absolute" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 relative" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <span>Marketplace Live Stream</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold uppercase">
                Realtime
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Live updates via Supabase event channels
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="inline-flex rounded-lg bg-slate-950 p-0.5 border border-slate-800 text-[11px]">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={cn(
              "px-2.5 py-1 font-semibold rounded-md transition-all",
              filter === "all"
                ? "bg-brand-500 text-slate-950 font-bold shadow-sm"
                : "text-slate-400 hover:text-white"
            )}
          >
            All Activity ({events.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("job")}
            className={cn(
              "px-2.5 py-1 font-semibold rounded-md transition-all",
              filter === "job"
                ? "bg-brand-500 text-slate-950 font-bold shadow-sm"
                : "text-slate-400 hover:text-white"
            )}
          >
            Jobs
          </button>
          <button
            type="button"
            onClick={() => setFilter("payment")}
            className={cn(
              "px-2.5 py-1 font-semibold rounded-md transition-all",
              filter === "payment"
                ? "bg-brand-500 text-slate-950 font-bold shadow-sm"
                : "text-slate-400 hover:text-white"
            )}
          >
            Payments
          </button>
        </div>
      </div>

      {/* Events List */}
      <div className="p-3 space-y-2 max-h-[380px] overflow-y-auto">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs">
            Awaiting live operational stream events...
          </div>
        ) : (
          filteredEvents.map((item) => {
            const isJob = item.type === "job";
            return (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-slate-950/70 border border-slate-850 hover:border-slate-750 transition-all flex items-center justify-between gap-3 group"
              >
                {/* Type Icon */}
                <div
                  className={cn(
                    "w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 shadow-sm",
                    isJob
                      ? "bg-sky-500/10 border-sky-500/30 text-sky-400"
                      : "bg-amber-500/10 border-amber-500/30 text-amber-400"
                  )}
                >
                  {isJob ? <Briefcase className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                </div>

                {/* Event Description */}
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white text-xs truncate">
                      {item.title}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 bg-slate-900 px-1 rounded border border-slate-800">
                      {item.code}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    {item.actor} {item.employer ? `• For ${item.employer}` : ""}
                  </p>
                </div>

                {/* Amount & Status & Time */}
                <div className="text-right shrink-0 space-y-1">
                  <span className="font-bold text-white font-mono text-xs block">
                    {formatCurrency(item.amount)}
                  </span>
                  <div className="flex items-center justify-end gap-1.5">
                    <StatusChip status={item.status} size="xs" />
                    <span className="text-[10px] text-slate-500 font-mono">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="p-2.5 border-t border-slate-800 bg-slate-950/40 text-[11px] text-slate-400 flex items-center justify-between px-4">
        <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
          <Radio className="w-3 h-3 animate-pulse" />
          <span>Listening on public schema</span>
        </span>
        <div className="flex items-center gap-3">
          <Link
            to="/jobs"
            className="hover:text-white transition-colors flex items-center gap-1"
          >
            <span>All Jobs</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <Link
            to="/payments"
            className="hover:text-white transition-colors flex items-center gap-1"
          >
            <span>Payments Ledger</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default DashboardLiveFeed;
