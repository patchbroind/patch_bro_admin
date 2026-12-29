import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid administrative email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const auditReasonSchema = z.object({
  reason: z
    .string()
    .min(5, "Mandatory audit justification must be at least 5 characters")
    .max(500, "Reason must not exceed 500 characters"),
});

export const platformConfigSchema = z.object({
  platform_fee_percent: z.number().min(0).max(50),
  negative_balance_threshold: z.number().max(0),
  withdrawal_holding_days: z.number().int().min(0).max(14),
  matching_top_n_workers: z.number().int().min(1).max(20),
  min_withdrawal_amount: z.number().positive(),
  max_withdrawal_amount: z.number().positive(),
  auto_block_negative_wallets: z.boolean(),
});

export const disputeResolutionSchema = z.object({
  resolutionType: z.enum(["REFUND_EMPLOYER", "PAID_WORKER", "SPLIT", "DISMISSED"]),
  refundAmount: z.number().min(0),
  workerAmount: z.number().min(0),
  notes: z.string().optional(),
  reason: z.string().min(5, "Audit justification is required"),
});

export const adminUserSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  role: z.enum(["super_admin", "admin"]),
  reason: z.string().min(5, "Audit reason is required"),
});

export const broadcastNotificationSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  message: z.string().min(10, "Message body must be at least 10 characters"),
  targetAudience: z.enum(["ALL_WORKERS", "ALL_EMPLOYERS", "ALL_USERS"]),
  priority: z.enum(["NORMAL", "HIGH", "URGENT"]),
});
