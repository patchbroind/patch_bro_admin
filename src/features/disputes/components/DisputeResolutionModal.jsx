import React, { useState } from "react";
import Modal from "@/components/ui/Modal";
import { formatCurrency } from "@/lib/formatters";
import { ShieldCheck, AlertTriangle } from "lucide-react";

const RESOLUTION_TYPES = [
  {
    value: "REFUND_EMPLOYER",
    label: "Full Refund to Customer",
    desc: "100% escrowed amount returned — worker receives nothing.",
    color: "rose",
  },
  {
    value: "PAID_WORKER",
    label: "Full Payout to Technician",
    desc: "Worker receives full disputed amount — no refund to customer.",
    color: "emerald",
  },
  {
    value: "SPLIT",
    label: "Custom Split Settlement",
    desc: "Manually split between both parties (must sum to dispute amount).",
    color: "amber",
  },
  {
    value: "DISMISSED",
    label: "Dismiss Dispute",
    desc: "No further action — original payment disposition stands.",
    color: "slate",
  },
];

export function DisputeResolutionModal({ isOpen, onClose, dispute, onResolve, isLoading }) {
  const [resolutionType, setResolutionType] = useState("REFUND_EMPLOYER");
  const [refundAmount, setRefundAmount] = useState(dispute?.dispute_amount || 0);
  const [workerAmount, setWorkerAmount] = useState(0);
  const [penalty, setPenalty] = useState(0);
  const [findings, setFindings] = useState("");
  const [notes, setNotes] = useState("");
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  if (!dispute) return null;

  const handleTypeChange = (t) => {
    setResolutionType(t);
    const amt = dispute.dispute_amount;
    if (t === "REFUND_EMPLOYER") { setRefundAmount(amt); setWorkerAmount(0); }
    else if (t === "PAID_WORKER") { setRefundAmount(0); setWorkerAmount(amt); }
    else if (t === "SPLIT") { setRefundAmount(Math.round(amt / 2)); setWorkerAmount(Math.round(amt / 2)); }
    else { setRefundAmount(0); setWorkerAmount(0); }
  };

  const isValid = reason.trim().length >= 10 && confirmed;

  const handleSubmit = () => {
    if (!isValid) return;
    onResolve({
      type: resolutionType,
      refund: Number(refundAmount),
      worker: Number(workerAmount),
      penalty: Number(penalty),
      findings,
      notes,
      reason,
    });
  };

  const selectedType = RESOLUTION_TYPES.find((r) => r.value === resolutionType);
  const colorMap = {
    rose: "bg-rose-950/40 border-rose-800 text-rose-300",
    emerald: "bg-emerald-950/40 border-emerald-800 text-emerald-300",
    amber: "bg-amber-950/40 border-amber-800 text-amber-300",
    slate: "bg-slate-800 border-slate-700 text-slate-400",
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Arbitrate & Settle Customer Dispute"
      subtitle={`Case ${dispute.id} · Disputed: ${formatCurrency(dispute.dispute_amount)}`}
      size="lg"
      footer={
        <>
          <button onClick={onClose} className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading || !isValid}
            className="px-4 py-2 bg-brand-500 hover:bg-brand-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-xs rounded-lg shadow-md shadow-brand-500/20 flex items-center gap-2 transition-all"
          >
            <ShieldCheck className="w-4 h-4" />
            {isLoading ? "Saving…" : "Confirm Settlement & Write Audit"}
          </button>
        </>
      }
    >
      <div className="space-y-5 text-xs">
        {/* Ruling Type */}
        <div>
          <label className="block font-semibold text-slate-300 mb-2">Arbitration Ruling</label>
          <div className="grid grid-cols-2 gap-2">
            {RESOLUTION_TYPES.map((rt) => (
              <button
                key={rt.value}
                onClick={() => handleTypeChange(rt.value)}
                className={`text-left px-3 py-2.5 rounded-lg border transition-all ${
                  resolutionType === rt.value
                    ? colorMap[rt.color]
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600"
                }`}
              >
                <p className="font-bold text-xs">{rt.label}</p>
                <p className="text-[10px] mt-0.5 opacity-70">{rt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Amounts */}
        {resolutionType !== "DISMISSED" && (
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Customer Refund (₹)</label>
              <input
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-rose-300 font-mono focus:outline-none focus:border-rose-600"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Worker Payout (₹)</label>
              <input
                type="number"
                value={workerAmount}
                onChange={(e) => setWorkerAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-emerald-300 font-mono focus:outline-none focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Penalty Deduct (₹)</label>
              <input
                type="number"
                value={penalty}
                onChange={(e) => setPenalty(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-mono focus:outline-none focus:border-amber-600"
              />
            </div>
          </div>
        )}

        {/* Findings */}
        <div>
          <label className="block text-slate-400 font-semibold mb-1">Factual Findings</label>
          <textarea
            value={findings}
            onChange={(e) => setFindings(e.target.value)}
            rows={2}
            placeholder="Document the facts found during investigation (evidence, timestamps, witness data)…"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 resize-none focus:outline-none focus:border-slate-600"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-slate-400 font-semibold mb-1">Resolution Notes (customer-visible)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Brief summary communicated to both parties via notification…"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 resize-none focus:outline-none focus:border-slate-600"
          />
        </div>

        {/* Mandatory audit reason */}
        <div>
          <label className="block text-slate-300 font-semibold mb-1">
            Mandatory Audit Justification <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="At least 10 characters — why this outcome was chosen…"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-brand-600"
          />
          {reason.trim().length > 0 && reason.trim().length < 10 && (
            <p className="mt-1 text-rose-400 text-[10px] flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Minimum 10 characters required
            </p>
          )}
        </div>

        {/* Confirmation */}
        <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-lg bg-amber-950/20 border border-amber-900/40">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5 accent-amber-500"
          />
          <span className="text-amber-200/80">
            I confirm this resolution is final. The financial adjustment will be applied to escrow
            balances and permanently logged in the audit trail.
          </span>
        </label>
      </div>
    </Modal>
  );
}
export default DisputeResolutionModal;
