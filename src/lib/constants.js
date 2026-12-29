export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
};

export const JOB_LIFECYCLE_STATES = {
  DRAFT: "DRAFT",
  PUBLISHED: "PUBLISHED",
  INVITING: "INVITING",
  ASSIGNED: "ASSIGNED",
  ON_THE_WAY: "ON_THE_WAY",
  ARRIVED: "ARRIVED",
  JOB_SHEET_PENDING: "JOB_SHEET_PENDING",
  JOB_SHEET_CONFIRMED: "JOB_SHEET_CONFIRMED",
  IN_PROGRESS: "IN_PROGRESS",
  ADDITIONAL_WORK: "ADDITIONAL_WORK",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  EXPIRED: "EXPIRED",
};

export const JOB_STATE_FLOW = [
  JOB_LIFECYCLE_STATES.DRAFT,
  JOB_LIFECYCLE_STATES.PUBLISHED,
  JOB_LIFECYCLE_STATES.INVITING,
  JOB_LIFECYCLE_STATES.ASSIGNED,
  JOB_LIFECYCLE_STATES.ON_THE_WAY,
  JOB_LIFECYCLE_STATES.ARRIVED,
  JOB_LIFECYCLE_STATES.JOB_SHEET_PENDING,
  JOB_LIFECYCLE_STATES.JOB_SHEET_CONFIRMED,
  JOB_LIFECYCLE_STATES.IN_PROGRESS,
  JOB_LIFECYCLE_STATES.ADDITIONAL_WORK,
  JOB_LIFECYCLE_STATES.COMPLETED,
];

export const JOB_STATE_CONFIG = {
  [JOB_LIFECYCLE_STATES.DRAFT]: {
    label: "Draft",
    color: "slate",
    badgeClass: "bg-slate-800 text-slate-300 border-slate-700",
    description: "Job created by employer but not yet published to marketplace",
  },
  [JOB_LIFECYCLE_STATES.PUBLISHED]: {
    label: "Published",
    color: "blue",
    badgeClass: "bg-blue-950/70 text-blue-300 border-blue-800",
    description: "Job published, awaiting matching dispatch",
  },
  [JOB_LIFECYCLE_STATES.INVITING]: {
    label: "Inviting",
    color: "amber",
    badgeClass: "bg-amber-950/70 text-amber-300 border-amber-800",
    description: "Matching engine dispatched invites to top 5 ranked workers",
  },
  [JOB_LIFECYCLE_STATES.ASSIGNED]: {
    label: "Assigned",
    color: "indigo",
    badgeClass: "bg-indigo-950/70 text-indigo-300 border-indigo-800",
    description: "Worker accepted job invitation",
  },
  [JOB_LIFECYCLE_STATES.ON_THE_WAY]: {
    label: "On The Way",
    color: "purple",
    badgeClass: "bg-purple-950/70 text-purple-300 border-purple-800",
    description: "Worker en route to employer job location",
  },
  [JOB_LIFECYCLE_STATES.ARRIVED]: {
    label: "Arrived",
    color: "cyan",
    badgeClass: "bg-cyan-950/70 text-cyan-300 border-cyan-800",
    description: "Worker arrived at site; preparing Job Sheet assessment",
  },
  [JOB_LIFECYCLE_STATES.JOB_SHEET_PENDING]: {
    label: "Job Sheet Pending",
    color: "yellow",
    badgeClass: "bg-yellow-950/70 text-yellow-300 border-yellow-800",
    description: "Initial job sheet submitted by worker, awaiting employer confirmation",
  },
  [JOB_LIFECYCLE_STATES.JOB_SHEET_CONFIRMED]: {
    label: "Job Sheet Confirmed",
    color: "teal",
    badgeClass: "bg-teal-950/70 text-teal-300 border-teal-800",
    description: "Employer verified and signed off on initial scope and quote",
  },
  [JOB_LIFECYCLE_STATES.IN_PROGRESS]: {
    label: "In Progress",
    color: "sky",
    badgeClass: "bg-sky-950/70 text-sky-300 border-sky-800",
    description: "Work underway based on confirmed Job Sheet",
  },
  [JOB_LIFECYCLE_STATES.ADDITIONAL_WORK]: {
    label: "Additional Work",
    color: "orange",
    badgeClass: "bg-orange-950/70 text-orange-300 border-orange-800",
    description: "Extra tasks or parts appended to job sheet with cost adjustments",
  },
  [JOB_LIFECYCLE_STATES.COMPLETED]: {
    label: "Completed",
    color: "emerald",
    badgeClass: "bg-emerald-950/70 text-emerald-300 border-emerald-800",
    description: "Work completed, final inspection done and payment processed",
  },
  [JOB_LIFECYCLE_STATES.CANCELLED]: {
    label: "Cancelled",
    color: "rose",
    badgeClass: "bg-rose-950/70 text-rose-300 border-rose-800",
    description: "Job cancelled prior to completion",
  },
  [JOB_LIFECYCLE_STATES.EXPIRED]: {
    label: "Expired",
    color: "neutral",
    badgeClass: "bg-neutral-800 text-neutral-400 border-neutral-700",
    description: "Invitations timed out without worker acceptance",
  },
};

export const PAYMENT_METHODS = {
  CASH: "CASH",
  ONLINE_RAZORPAY: "ONLINE_RAZORPAY",
};

export const PAYMENT_STATUSES = {
  PENDING: "PENDING",
  HELD_ESCROW: "HELD_ESCROW",
  RELEASED: "RELEASED",
  REFUNDED: "REFUNDED",
  FAILED: "FAILED",
};

export const WITHDRAWAL_STATUSES = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
};

export const KYC_STATUSES = {
  PENDING: "PENDING",
  VERIFIED: "VERIFIED",
  REJECTED: "REJECTED",
  INCOMPLETE: "INCOMPLETE",
};

export const DISPUTE_STATUSES = {
  OPEN: "OPEN",
  UNDER_INVESTIGATION: "UNDER_INVESTIGATION",
  RESOLVED_REFUNDED: "RESOLVED_REFUNDED",
  RESOLVED_PAID_WORKER: "RESOLVED_PAID_WORKER",
  RESOLVED_SPLIT: "RESOLVED_SPLIT",
  DISMISSED: "DISMISSED",
};

export const DEFAULT_PLATFORM_CONFIG = {
  platform_fee_percent: 15.0, // 15%
  negative_balance_threshold: -1000, // ₹1,000 negative limit
  withdrawal_holding_days: 2, // 2 business days
  matching_top_n_workers: 5,
  min_withdrawal_amount: 500,
  max_withdrawal_amount: 50000,
};

export const AUDIT_ACTIONS = {
  UPDATE_PLATFORM_CONFIG: "UPDATE_PLATFORM_CONFIG",
  APPROVE_WITHDRAWAL: "APPROVE_WITHDRAWAL",
  REJECT_WITHDRAWAL: "REJECT_WITHDRAWAL",
  UNBLOCK_WALLET: "UNBLOCK_WALLET",
  BLOCK_WALLET: "BLOCK_WALLET",
  RESOLVE_DISPUTE: "RESOLVE_DISPUTE",
  ADD_DISPUTE_NOTE: "ADD_DISPUTE_NOTE",
  MODERATE_REVIEW: "MODERATE_REVIEW",
  DELETE_REVIEW: "DELETE_REVIEW",
  CREATE_BADGE: "CREATE_BADGE",
  UPDATE_BADGE: "UPDATE_BADGE",
  DELETE_BADGE: "DELETE_BADGE",
  AWARD_BADGE: "AWARD_BADGE",
  REVOKE_BADGE: "REVOKE_BADGE",
  CREATE_ADMIN: "CREATE_ADMIN",
  INVITE_ADMIN: "INVITE_ADMIN",
  SUSPEND_ADMIN: "SUSPEND_ADMIN",
  ACTIVATE_ADMIN: "ACTIVATE_ADMIN",
  RESET_PASSWORD_ADMIN: "RESET_PASSWORD_ADMIN",
  DELETE_ADMIN: "DELETE_ADMIN",
  UPDATE_ADMIN_PERMISSIONS: "UPDATE_ADMIN_PERMISSIONS",
  CANCEL_JOB: "CANCEL_JOB",
  OVERRIDE_JOB_SHEET: "OVERRIDE_JOB_SHEET",
  VERIFY_KYC: "VERIFY_KYC",
  REJECT_KYC: "REJECT_KYC",
  SEND_BROADCAST: "SEND_BROADCAST",
};

export const PERMISSION_MODULES = [
  { id: "jobs", label: "Jobs Lifecycle & Dispatch", icon: "Briefcase" },
  { id: "jobsheets", label: "Job Sheets & Pricing", icon: "FileSpreadsheet" },
  { id: "workers", label: "Skilled Workers", icon: "Users" },
  { id: "employers", label: "Employer Accounts", icon: "UserSquare2" },
  { id: "verifications", label: "KYC Verifications", icon: "ShieldCheck" },
  { id: "wallets", label: "Wallets & Balances", icon: "Wallet" },
  { id: "withdrawals", label: "Withdrawals Queue", icon: "ArrowDownToLine" },
  { id: "disputes", label: "Disputes Resolution", icon: "Scale" },
  { id: "reviews", label: "Reviews Moderation", icon: "Star" },
  { id: "badges", label: "Badges & Reputation", icon: "Award" },
  { id: "notifications", label: "Broadcasts & Push", icon: "Bell" },
  { id: "reports", label: "Financial & Ops Reports", icon: "BarChart3" },
  { id: "settings", label: "Platform Parameters", icon: "Settings" },
  { id: "admins", label: "Staff Admin Accounts", icon: "Shield" },
  { id: "audit_logs", label: "Immutable Audit Logs", icon: "History" },
];

export const PERMISSION_ACTIONS = [
  { id: "view", label: "View", color: "blue" },
  { id: "create", label: "Create", color: "emerald" },
  { id: "edit", label: "Edit", color: "amber" },
  { id: "delete", label: "Delete", color: "rose" },
  { id: "approve", label: "Approve", color: "purple" },
];

