import React, { forwardRef } from "react";
import { cn } from "./cn";

// Status configuration map for Job, Payment, Dispute, Withdrawal, and KYC states
const STATUS_STYLES = {
  // 13 Job States
  draft: { label: "Draft", bg: "bg-slate-800", text: "text-slate-400", border: "border-slate-700" },
  published: { label: "Published", bg: "bg-blue-950/60", text: "text-blue-300", border: "border-blue-800" },
  inviting: { label: "Inviting Workers", bg: "bg-amber-950/60", text: "text-amber-300", border: "border-amber-800", pulse: true },
  assigned: { label: "Assigned", bg: "bg-indigo-950/60", text: "text-indigo-300", border: "border-indigo-800" },
  on_the_way: { label: "On The Way", bg: "bg-purple-950/60", text: "text-purple-300", border: "border-purple-800", pulse: true },
  arrived: { label: "Arrived at Site", bg: "bg-cyan-950/60", text: "text-cyan-300", border: "border-cyan-800" },
  job_sheet_pending: { label: "Job Sheet Pending", bg: "bg-yellow-950/60", text: "text-yellow-300", border: "border-yellow-800", pulse: true },
  job_sheet_confirmed: { label: "Job Sheet Confirmed", bg: "bg-teal-950/60", text: "text-teal-300", border: "border-teal-800" },
  in_progress: { label: "In Progress", bg: "bg-sky-950/60", text: "text-sky-300", border: "border-sky-800", pulse: true },
  additional_work: { label: "Additional Work", bg: "bg-orange-950/60", text: "text-orange-300", border: "border-orange-800" },
  completed: { label: "Completed", bg: "bg-emerald-950/60", text: "text-emerald-300", border: "border-emerald-800" },
  cancelled: { label: "Cancelled", bg: "bg-rose-950/60", text: "text-rose-300", border: "border-rose-800" },
  expired: { label: "Expired", bg: "bg-zinc-800", text: "text-zinc-400", border: "border-zinc-700" },

  // Payment States
  paid: { label: "Paid", bg: "bg-emerald-950/60", text: "text-emerald-300", border: "border-emerald-800" },
  refunded: { label: "Refunded", bg: "bg-slate-800", text: "text-slate-300", border: "border-slate-700" },
  partially_refunded: { label: "Partially Refunded", bg: "bg-purple-950/60", text: "text-purple-300", border: "border-purple-800" },
  failed: { label: "Failed", bg: "bg-rose-950/60", text: "text-rose-300", border: "border-rose-800" },

  // Dispute States
  opened: { label: "Opened", bg: "bg-rose-950/60", text: "text-rose-300", border: "border-rose-800", pulse: true },
  under_review: { label: "Under Review", bg: "bg-amber-950/60", text: "text-amber-300", border: "border-amber-800", pulse: true },
  investigating: { label: "Investigating", bg: "bg-blue-950/60", text: "text-blue-300", border: "border-blue-800" },
  resolved: { label: "Resolved", bg: "bg-emerald-950/60", text: "text-emerald-300", border: "border-emerald-800" },
  dismissed: { label: "Dismissed", bg: "bg-slate-800", text: "text-slate-400", border: "border-slate-700" },

  // Withdrawal States
  holding: { label: "Holding (48h)", bg: "bg-amber-950/60", text: "text-amber-300", border: "border-amber-800" },
  approved: { label: "Approved", bg: "bg-emerald-950/60", text: "text-emerald-300", border: "border-emerald-800" },
  rejected: { label: "Rejected", bg: "bg-rose-950/60", text: "text-rose-300", border: "border-rose-800" },

  // Verification / KYC States
  verified: { label: "Verified", bg: "bg-emerald-950/60", text: "text-emerald-300", border: "border-emerald-800" },
  pending: { label: "Pending Review", bg: "bg-yellow-950/60", text: "text-yellow-300", border: "border-yellow-800" },
  submitted: { label: "Submitted", bg: "bg-blue-950/60", text: "text-blue-300", border: "border-blue-800" },
  action_required: { label: "Action Required", bg: "bg-rose-950/60", text: "text-rose-300", border: "border-rose-800", pulse: true },
};

export const StatusChip = forwardRef(
  (
    {
      status,
      size = "md", // sm, md
      label,
      dot = true,
      className,
      ...props
    },
    ref
  ) => {
    if (!status) return null;

    const normalized = String(status).toLowerCase().replace(/\s+/g, "_");
    const config = STATUS_STYLES[normalized] || {
      label: label || status.replace(/_/g, " "),
      bg: "bg-slate-800",
      text: "text-slate-300",
      border: "border-slate-700",
      pulse: false,
    };

    const sizeStyles = {
      sm: "px-2 py-0.5 text-[10px]",
      md: "px-2.5 py-0.5 text-xs",
    };

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 font-medium rounded-full border shadow-sm select-none tracking-wide capitalize",
          sizeStyles[size],
          config.bg,
          config.text,
          config.border,
          className
        )}
        {...props}
      >
        {dot && (
          <span className="relative flex h-1.5 w-1.5">
            {config.pulse && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
            )}
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current opacity-90" />
          </span>
        )}
        <span>{label || config.label}</span>
      </span>
    );
  }
);

StatusChip.displayName = "StatusChip";
export default StatusChip;
