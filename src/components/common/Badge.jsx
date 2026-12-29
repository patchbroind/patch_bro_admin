import React from "react";
import { cn } from "@/lib/utils";
import { JOB_STATE_CONFIG, KYC_STATUSES, DISPUTE_STATUSES, WITHDRAWAL_STATUSES } from "@/lib/constants";

export default function Badge({ children, variant = "default", size = "md", className, dot = false }) {
  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-xs",
    lg: "px-3 py-1.5 text-sm",
  };

  const variantClasses = {
    default: "bg-slate-800 text-slate-200 border-slate-700",
    primary: "bg-amber-950/60 text-amber-300 border-amber-800/80",
    success: "bg-emerald-950/60 text-emerald-300 border-emerald-800/80",
    warning: "bg-yellow-950/60 text-yellow-300 border-yellow-800/80",
    danger: "bg-rose-950/60 text-rose-300 border-rose-800/80",
    info: "bg-blue-950/60 text-blue-300 border-blue-800/80",
    purple: "bg-purple-950/60 text-purple-300 border-purple-800/80",
    cyan: "bg-cyan-950/60 text-cyan-300 border-cyan-800/80",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-full border shadow-sm",
        sizeClasses[size] || sizeClasses.md,
        variantClasses[variant] || variantClasses.default,
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full",
            variant === "success" && "bg-emerald-400",
            variant === "danger" && "bg-rose-400",
            variant === "warning" && "bg-yellow-400",
            variant === "primary" && "bg-amber-400",
            variant === "info" && "bg-blue-400",
            (!variant || variant === "default") && "bg-slate-400"
          )}
        />
      )}
      {children}
    </span>
  );
}

export function JobStateBadge({ status, className }) {
  const config = JOB_STATE_CONFIG[status] || {
    label: status,
    badgeClass: "bg-slate-800 text-slate-300 border-slate-700",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border tracking-wide",
        config.badgeClass,
        className
      )}
      title={config.description}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {config.label}
    </span>
  );
}

export function KycStatusBadge({ status, className }) {
  if (status === KYC_STATUSES.VERIFIED) {
    return <Badge variant="success" dot className={className}>Verified</Badge>;
  }
  if (status === KYC_STATUSES.PENDING) {
    return <Badge variant="warning" dot className={className}>KYC Pending</Badge>;
  }
  if (status === KYC_STATUSES.REJECTED) {
    return <Badge variant="danger" dot className={className}>Rejected</Badge>;
  }
  return <Badge variant="default" dot className={className}>Incomplete</Badge>;
}

export function DisputeStatusBadge({ status, className }) {
  if (status === DISPUTE_STATUSES.OPEN) {
    return <Badge variant="danger" dot className={className}>Open Dispute</Badge>;
  }
  if (status === DISPUTE_STATUSES.UNDER_INVESTIGATION) {
    return <Badge variant="warning" dot className={className}>Investigating</Badge>;
  }
  if (status?.startsWith("RESOLVED")) {
    return <Badge variant="success" dot className={className}>Resolved</Badge>;
  }
  return <Badge variant="default" className={className}>{status}</Badge>;
}

export function WithdrawalStatusBadge({ status, className }) {
  if (status === WITHDRAWAL_STATUSES.PENDING) {
    return <Badge variant="warning" dot className={className}>Pending Approval</Badge>;
  }
  if (status === WITHDRAWAL_STATUSES.APPROVED) {
    return <Badge variant="success" dot className={className}>Approved & Transferred</Badge>;
  }
  if (status === WITHDRAWAL_STATUSES.REJECTED) {
    return <Badge variant="danger" dot className={className}>Rejected</Badge>;
  }
  return <Badge variant="default" className={className}>{status}</Badge>;
}
