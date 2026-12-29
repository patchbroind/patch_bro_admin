import React from "react";
import { formatDateTime } from "@/lib/formatters";
import {
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Flame,
  ShieldAlert,
} from "lucide-react";

// Standard chronological progression stages
const CHRONOLOGICAL_STAGES = [
  { id: "draft", label: "Draft" },
  { id: "inviting", label: "Inviting" },
  { id: "assigned", label: "Assigned" },
  { id: "on_the_way", label: "En Route" },
  { id: "arrived", label: "Arrived" },
  { id: "job_sheet_pending", label: "Sheet Pending" },
  { id: "job_sheet_confirmed", label: "Confirmed" },
  { id: "in_progress", label: "In Progress" },
  { id: "additional_work", label: "Add'l Work" },
  { id: "completed", label: "Completed" },
];

export function JobLifecycleStepper({ status, timestamps = {} }) {
  const normalizedStatus = String(status || "").toLowerCase();

  const isCancelled = normalizedStatus === "cancelled";
  const isDisputed = normalizedStatus === "disputed";
  const isExpired = normalizedStatus === "expired";

  // Find index in chronological flow
  const currentFlowIndex = CHRONOLOGICAL_STAGES.findIndex(
    (s) => s.id === normalizedStatus
  );

  return (
    <div className="glass-card p-5 sm:p-6 border-slate-800 space-y-4">
      {/* Title & Terminal Status Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            13-Stage Marketplace Lifecycle Progress
          </h3>
        </div>

        {/* Terminal Alerts */}
        {isCancelled && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-bold shadow-sm">
            <XCircle className="w-3.5 h-3.5" />
            <span>Job Terminated (Cancelled by Authority)</span>
          </div>
        )}
        {isDisputed && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-bold animate-pulse shadow-sm">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Job Under Formal Dispute Investigation</span>
          </div>
        )}
        {isExpired && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs font-bold">
            <Clock className="w-3.5 h-3.5" />
            <span>Dispatch Window Expired Without Acceptance</span>
          </div>
        )}
      </div>

      {/* Stepper Scroll Container */}
      <div className="overflow-x-auto pb-4 pt-2">
        <div className="flex items-start min-w-[950px] justify-between relative px-2">
          {/* Connecting Background Line */}
          <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-800 z-0" />

          {CHRONOLOGICAL_STAGES.map((stage, idx) => {
            const isDone = currentFlowIndex > idx;
            const isCurrent = currentFlowIndex === idx;
            const isFuture = currentFlowIndex < idx && !isCancelled && !isDisputed && !isExpired;

            const timestamp = timestamps[stage.id];

            return (
              <div
                key={stage.id}
                className="flex flex-col items-center relative z-10 w-24 text-center group"
              >
                {/* Node Circle */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-200 ${
                    isDone
                      ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-emerald-500/20 shadow-md"
                      : isCurrent
                      ? "bg-amber-500 text-slate-950 border-amber-300 ring-4 ring-amber-500/20 shadow-amber-500/30 shadow-lg scale-110"
                      : "bg-slate-900 text-slate-500 border-slate-800"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>

                {/* Stage Label */}
                <span
                  className={`mt-2 text-[11px] leading-tight font-semibold tracking-tight ${
                    isCurrent
                      ? "text-amber-300 font-bold"
                      : isDone
                      ? "text-slate-200"
                      : "text-slate-500"
                  }`}
                >
                  {stage.label}
                </span>

                {/* Timestamp if present */}
                {timestamp ? (
                  <span className="text-[9px] font-mono text-slate-400 mt-0.5 leading-tight">
                    {formatDateTime(timestamp, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                ) : isCurrent ? (
                  <span className="text-[9px] font-bold text-amber-400 mt-0.5 animate-pulse">
                    Active
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
export default JobLifecycleStepper;
