import React from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import {
  Clock,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Send,
  AlertTriangle,
  History,
  User,
  ArrowRight,
} from "lucide-react";
import { formatDateTime } from "@/lib/formatters";

export function WithdrawalStatusHistoryModal({ isOpen, onClose, withdrawal }) {
  if (!withdrawal) return null;

  const isApproved = withdrawal.status === "APPROVED";
  const isRejected = withdrawal.status === "REJECTED";
  const isPending = withdrawal.status === "PENDING";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2 text-white text-base font-bold">
          <History className="w-5 h-5 text-brand-400" />
          <span>Withdrawal Lifecycle & Audit History</span>
        </div>
      }
      size="md"
      footer={
        <Button variant="secondary" size="sm" onClick={onClose} className="w-full">
          Close History
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Request Header */}
        <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-white">{withdrawal.worker_name}</div>
            <div className="text-[10px] text-slate-400 font-mono">Ref: {withdrawal.id}</div>
          </div>
          <div className="text-right font-mono font-bold text-emerald-400 text-sm">
            <CurrencyDisplay amount={withdrawal.amount} />
          </div>
        </div>

        {/* Timeline */}
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
          {/* Step 1: Requested */}
          <div className="relative">
            <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/40 flex items-center justify-center text-[10px]">
              <Clock className="w-3 h-3" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold text-white flex items-center justify-between">
                <span>Payout Requested by Worker</span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {withdrawal.requested_at ? formatDateTime(withdrawal.requested_at) : "N/A"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Requested ₹{withdrawal.amount} transfer to verified bank account ({withdrawal.bank_account?.bank_name || "Bank"}).
              </p>
            </div>
          </div>

          {/* Step 2: 2-Day Holding Rule */}
          <div className="relative">
            <div
              className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full border flex items-center justify-center text-[10px] ${
                withdrawal.holding_cleared
                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                  : "bg-amber-500/20 text-amber-400 border-amber-500/40"
              }`}
            >
              {withdrawal.holding_cleared ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <Clock className="w-3 h-3" />
              )}
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold text-white flex items-center justify-between">
                <span>2-Business-Day Anti-Fraud Holding Period</span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {withdrawal.holding_cleared ? "Cleared" : "Active"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {withdrawal.holding_cleared
                  ? "Compliance holding window completed. Payout unlocked for administrative release."
                  : "Subject to mandatory 48-hour dispute latency protection window."}
              </p>
            </div>
          </div>

          {/* Step 3: Admin Approval / Rejection */}
          {(isApproved || isRejected) && (
            <div className="relative">
              <div
                className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full border flex items-center justify-center text-[10px] ${
                  isApproved
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                    : "bg-rose-500/20 text-rose-400 border-rose-500/40"
                }`}
              >
                {isApproved ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-white flex items-center justify-between">
                  <span>{isApproved ? "Approved by Administration" : "Rejected by Administration"}</span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {formatDateTime(withdrawal.approved_at || withdrawal.rejected_at)}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300">
                  Officer: <strong className="text-white">{withdrawal.approved_by || withdrawal.rejected_by}</strong>
                </div>
                {(withdrawal.admin_note || withdrawal.rejected_reason) && (
                  <div className="text-[11px] text-slate-400 italic bg-slate-950 p-2 rounded border border-slate-800">
                    "{withdrawal.admin_note || withdrawal.rejected_reason}"
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Payout Execution */}
          {isApproved && (
            <div className="relative">
              <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 flex items-center justify-center text-[10px]">
                <Send className="w-3 h-3" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-white flex items-center justify-between">
                  <span>RazorpayX Payout Dispatched</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">Processed</span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Gateway Ref: <span className="text-indigo-300">{withdrawal.razorpay_payout_id || "pout_88291039"}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default WithdrawalStatusHistoryModal;
