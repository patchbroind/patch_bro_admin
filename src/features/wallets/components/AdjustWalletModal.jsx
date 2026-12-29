import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import {
  ShieldAlert,
  ArrowUpRight,
  ArrowDownLeft,
  Lock,
  DollarSign,
  AlertCircle,
} from "lucide-react";

export function AdjustWalletModal({ isOpen, onClose, worker, onConfirm, isLoading }) {
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("credit"); // "credit" | "debit"
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  if (!worker) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Please enter a valid positive adjustment amount.");
      return;
    }

    if (!reason || reason.trim().length < 8) {
      setError("Mandatory audit reason must be at least 8 characters.");
      return;
    }

    setError("");
    onConfirm?.({
      workerId: worker.worker_id,
      amount: parsedAmount,
      type,
      reason: reason.trim(),
    });
  };

  const handleClose = () => {
    setAmount("");
    setReason("");
    setError("");
    onClose?.();
  };

  const currentBalance = worker.wallet?.balance || 0;
  const parsedAmt = parseFloat(amount) || 0;
  const simulatedAfter =
    type === "credit" ? currentBalance + parsedAmt : currentBalance - parsedAmt;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        <div className="flex items-center gap-2 text-white text-base font-bold">
          <ShieldAlert className="w-5 h-5 text-amber-400" />
          <span>Super Admin Wallet Adjustment (RPC)</span>
        </div>
      }
      size="md"
      footer={
        <div className="flex items-center justify-between w-full">
          <Button variant="ghost" size="sm" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant={type === "credit" ? "primary" : "danger"}
            size="sm"
            onClick={handleSubmit}
            isLoading={isLoading}
            disabled={!amount || !reason.trim() || isLoading}
          >
            Execute {type === "credit" ? "Credit (+)" : "Debit (-)"} Adjustment
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Compliance Notice */}
        <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-800/40 text-xs flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-slate-300 text-[11px] leading-relaxed">
            Calls database RPC <code className="font-mono text-amber-300">admin_adjust_wallet</code>. Automatically records a signed double-entry entry in <code className="font-mono text-amber-300">wallet_transactions</code>.
          </p>
        </div>

        {/* Worker Balance Summary */}
        <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
          <div>
            <div className="font-semibold text-white">{worker.worker_name}</div>
            <div className="text-[10px] text-slate-400 font-mono">{worker.worker_phone}</div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Current Balance</span>
            <span className="font-mono font-bold text-white">
              <CurrencyDisplay amount={currentBalance} />
            </span>
          </div>
        </div>

        {/* Type Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Adjustment Type</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setType("credit")}
              className={`p-2.5 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-2 ${
                type === "credit"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm"
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
              }`}
            >
              <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
              <span>Credit (Top-Up / Refund)</span>
            </button>
            <button
              type="button"
              onClick={() => setType("debit")}
              className={`p-2.5 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-2 ${
                type === "debit"
                  ? "bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm"
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
              }`}
            >
              <ArrowUpRight className="w-4 h-4 text-rose-400" />
              <span>Debit (Penalty / Fee)</span>
            </button>
          </div>
        </div>

        {/* Amount Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Adjustment Amount (₹)</label>
          <input
            type="number"
            step="0.01"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g., 500"
            className="w-full text-xs bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white font-mono placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        {/* Preview Balance Change */}
        {parsedAmt > 0 && (
          <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 text-xs flex items-center justify-between font-mono">
            <span className="text-slate-400 text-[11px]">Simulated Post-Adjustment Balance:</span>
            <span
              className={`font-bold ${
                simulatedAfter < 0 ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              <CurrencyDisplay amount={simulatedAfter} />
            </span>
          </div>
        )}

        {/* Audit Reason */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
            <span>Mandatory Audit Justification</span>
            <span className="text-[10px] text-slate-500 font-normal">Min 8 characters</span>
          </label>
          <textarea
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Worker made offline cash top-up at customer care counter, receipt #RCP-8821..."
            className="w-full text-xs bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 resize-none"
          />
        </div>

        {error && <div className="text-xs text-rose-400 flex items-center gap-1">{error}</div>}
      </form>
    </Modal>
  );
}

export default AdjustWalletModal;
