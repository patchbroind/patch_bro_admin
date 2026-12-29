import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { formatCurrency } from "@/lib/formatters";
import { AlertTriangle, ShieldAlert, Award, LogOut, Wallet } from "lucide-react";

export function BlockWorkerModal({
  isOpen,
  onClose,
  worker,
  onConfirm,
  isSubmitting,
}) {
  const [reason, setReason] = useState("");
  const isBlocked = worker?.wallet?.is_blocked || worker?.is_blocked;

  const handleAction = () => {
    if (!reason.trim()) return;
    onConfirm({
      action: isBlocked ? "unblock" : "block",
      reason,
    });
    setReason("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isBlocked ? "Unblock Technician Account" : "Suspend Technician Account"}
      size="md"
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-950/20 border border-rose-900/40 text-rose-300">
          <ShieldAlert className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">
              {isBlocked
                ? "Restore worker dispatch readiness?"
                : "Confirm worker marketplace suspension (RPC: admin_block_worker)?"}
            </p>
            <p className="text-slate-400 text-[11px]">
              {isBlocked
                ? "This will remove the block flag on worker_profiles and allow matching invitations to be dispatched to this technician."
                : "The technician will be prohibited from accepting new jobs. Active job assignments will be audited and the reason will be logged in the immutable audit log."}
            </p>
          </div>
        </div>

        <div>
          <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
            Administrative Justification <span className="text-rose-400">*</span>
          </label>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              isBlocked
                ? "State grounds for lifting suspension (e.g., negative balance cleared, dispute resolved)..."
                : "State grounds for account block (e.g., severe customer complaint, safety violation)..."
            }
            rows={3}
            className="w-full text-xs"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={isBlocked ? "success" : "danger"}
            size="sm"
            onClick={handleAction}
            loading={isSubmitting}
            disabled={!reason.trim()}
          >
            {isBlocked ? "Execute Unblock RPC" : "Execute Block RPC"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function AdjustWalletModal({
  isOpen,
  onClose,
  worker,
  onConfirm,
  isSubmitting,
}) {
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");

  const currentBalance = worker?.wallet?.balance || 0;
  const numAmount = parseFloat(amount) || 0;
  const nextBalance = currentBalance + numAmount;
  const willBreachThreshold = nextBalance <= -1000;

  const handleAction = () => {
    if (numAmount === 0 || !reason.trim()) return;
    onConfirm({
      amount: numAmount,
      reason,
    });
    setAmount("");
    setReason("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Adjust Wallet Ledger (RPC: admin_adjust_wallet) — ${worker?.full_name || "Worker"}`}
      size="md"
    >
      <div className="space-y-4 text-xs">
        {/* Balance Preview Card */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span>Current Wallet Balance:</span>
            <span className="font-mono font-bold text-white text-sm">
              {formatCurrency(currentBalance)}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Adjustment (Credit / Debit):</span>
            <span
              className={`font-mono font-bold ${
                numAmount > 0 ? "text-emerald-400" : numAmount < 0 ? "text-rose-400" : "text-slate-400"
              }`}
            >
              {numAmount > 0 ? `+${formatCurrency(numAmount)}` : formatCurrency(numAmount)}
            </span>
          </div>
          <div className="border-t border-slate-800 pt-2 flex items-center justify-between">
            <span className="font-bold text-white">Projected Balance After Adjustment:</span>
            <span
              className={`font-mono font-bold text-sm ${
                willBreachThreshold ? "text-rose-400" : "text-brand-400"
              }`}
            >
              {formatCurrency(nextBalance)}
            </span>
          </div>
        </div>

        {willBreachThreshold && (
          <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-900/50 text-rose-300 text-[11px] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>
              Warning: Balance will fall below the <strong>-₹1,000</strong> threshold. The system
              will automatically place an operational lock on this worker.
            </span>
          </div>
        )}

        <div>
          <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
            Adjustment Amount (INR) <span className="text-rose-400">*</span>
          </label>
          <Input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g., 500 for credit, -250 for debit..."
            className="w-full text-xs font-mono"
          />
          <span className="text-[10px] text-slate-500 mt-1 block">
            Enter positive amount to credit, negative amount to debit.
          </span>
        </div>

        <div>
          <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
            Mandatory Accounting Reason <span className="text-rose-400">*</span>
          </label>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="State accounting justification (e.g., Dispute settlement refund, platform fee adjustment)..."
            rows={3}
            className="w-full text-xs"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleAction}
            loading={isSubmitting}
            disabled={numAmount === 0 || !reason.trim()}
            leftIcon={<Wallet className="w-3.5 h-3.5" />}
          >
            Execute Ledger Adjustment
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function AwardBadgeModal({
  isOpen,
  onClose,
  worker,
  onConfirm,
  isSubmitting,
}) {
  const [badgeId, setBadgeId] = useState("master");
  const [reason, setReason] = useState("");

  const badgeOptions = [
    {
      id: "master",
      label: "Master Tradesman (Skill Excellence)",
      icon: "Award",
      name: "Master Tradesman",
      category: "Skill Excellence",
      description: "Recognized for elite quality workmanship and trade mastery",
    },
    {
      id: "streak",
      label: "Zero Cancellation Streak (Reliability)",
      icon: "ShieldCheck",
      name: "Zero Cancellation Streak",
      category: "Reliability",
      description: "Maintained zero cancellations across 50 consecutive service calls",
    },
    {
      id: "fivestar",
      label: "Five Star Legend (Reputation)",
      icon: "Star",
      name: "Five Star Legend",
      category: "Reputation",
      description: "Consistent 4.9+ star rating from verified employers",
    },
    {
      id: "speed",
      label: "Rapid Responder (Speed)",
      icon: "Zap",
      name: "Rapid Responder",
      category: "Speed",
      description: "Consistently arrives on-site in under 30 minutes",
    },
  ];

  const handleAction = () => {
    const selected = badgeOptions.find((b) => b.id === badgeId) || badgeOptions[0];
    onConfirm({
      name: selected.name,
      icon: selected.icon,
      category: selected.category,
      description: selected.description,
      awarded_at: new Date().toISOString(),
      reason: reason || "Manual merit award by administrator",
    });
    setReason("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Award Platform Reputation Badge — ${worker?.full_name || "Worker"}`}
      size="md"
    >
      <div className="space-y-4 text-xs">
        <div>
          <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
            Select Badge to Award
          </label>
          <Select
            value={badgeId}
            onChange={(e) => setBadgeId(e.target.value)}
            options={badgeOptions.map((b) => ({ label: b.label, value: b.id }))}
          />
        </div>

        <div>
          <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
            Award Justification Note
          </label>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Document why this badge is being granted to this technician..."
            rows={3}
            className="w-full text-xs"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleAction}
            loading={isSubmitting}
            leftIcon={<Award className="w-3.5 h-3.5 text-amber-400" />}
          >
            Grant Badge
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function ForceLogoutModal({
  isOpen,
  onClose,
  worker,
  onConfirm,
  isSubmitting,
}) {
  const handleAction = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Force Invalidate Active Worker Session"
      size="sm"
    >
      <div className="space-y-4 text-xs">
        <p className="text-slate-300 leading-relaxed">
          Are you sure you want to forcibly log out <strong>{worker?.full_name}</strong>?
          This will revoke active JWT refresh tokens and set the technician's availability to
          offline immediately.
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleAction}
            loading={isSubmitting}
            leftIcon={<LogOut className="w-3.5 h-3.5" />}
          >
            Force Logout
          </Button>
        </div>
      </div>
    </Modal>
  );
}
