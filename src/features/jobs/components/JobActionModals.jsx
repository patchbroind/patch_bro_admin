import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/store";
import { toast } from "sonner";
import {
  X,
  AlertTriangle,
  UserCheck,
  ShieldAlert,
  HelpCircle,
  FileWarning,
} from "lucide-react";

/**
 * 1. Force Cancel Modal (Calls RPC admin_force_cancel_job + reason)
 */
export function ForceCancelModal({ isOpen, onClose, job }) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [reason, setReason] = useState("");

  const QUICK_REASONS = [
    "Customer requested immediate cancellation due to emergency",
    "Assigned technician no-show past dispatch threshold",
    "Hazardous/unsafe working environment identified on site",
    "Commercial billing dispute before job sheet confirmation",
    "Suspected fraudulent order / duplicate booking",
  ];

  const cancelMutation = useMutation({
    mutationFn: () => marketplaceApi.forceCancelJob(job.id, reason, user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job", job.id] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["invitations"] });
      toast.success("Job cancelled by administrative authority");
      onClose();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to force-cancel job");
    },
  });

  if (!isOpen || !job) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-rose-950/20">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Force Cancel Job: {job.code}
              </h3>
              <p className="text-[11px] text-rose-400">
                Administrative override (RPC: admin_force_cancel_job)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Current Status:</span>
              <span className="font-bold text-amber-400 font-mono uppercase">{job.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Customer:</span>
              <span className="font-semibold text-white">{job.employer_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Technician:</span>
              <span className="font-semibold text-white">{job.worker_name || "Unassigned"}</span>
            </div>
          </div>

          <div className="p-3 bg-rose-950/30 border border-rose-800/60 rounded-xl text-xs text-rose-300 flex items-start gap-2">
            <FileWarning className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              <strong>Important:</strong> This action terminates all pending technician dispatch invitations, halts escrow capture, and logs a permanent entry in the platform audit registry.
            </p>
          </div>

          {/* Reason Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Cancellation Justification <span className="text-rose-400">*</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide a mandatory reason for overriding and cancelling this job..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors resize-none"
            />
          </div>

          {/* Quick Reasons */}
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1.5 tracking-wider">
              Quick Justification Suggestions:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_REASONS.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setReason(r)}
                  className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-400 hover:text-slate-200 text-left transition-colors"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-950/60 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={cancelMutation.isPending}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            Go Back
          </button>
          <button
            type="button"
            onClick={() => cancelMutation.mutate()}
            disabled={cancelMutation.isPending || !reason.trim()}
            className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-rose-600/20 transition-all"
          >
            {cancelMutation.isPending ? "Executing Cancel..." : "Confirm Force Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * 2. Reassign Worker Modal
 */
export function ReassignWorkerModal({ isOpen, onClose, job }) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [selectedWorkerId, setSelectedWorkerId] = useState("");
  const [reason, setReason] = useState("");

  const { data: workers = [] } = useQuery({
    queryKey: ["available-workers"],
    queryFn: () => marketplaceApi.getWorkers({ kyc_status: "VERIFIED", is_blocked: false }),
    enabled: isOpen,
  });

  const reassignMutation = useMutation({
    mutationFn: () =>
      marketplaceApi.reassignJobWorker(job.id, selectedWorkerId, reason, user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job", job.id] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast.success("Job reassigned to new technician successfully");
      onClose();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to reassign worker");
    },
  });

  if (!isOpen || !job) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Reassign Technician: {job.code}
              </h3>
              <p className="text-[11px] text-slate-400">
                Current: {job.worker_name || "Unassigned"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Select Replacement Technician <span className="text-rose-400">*</span>
            </label>
            <select
              value={selectedWorkerId}
              onChange={(e) => setSelectedWorkerId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
            >
              <option value="">-- Choose verified technician --</option>
              {workers
                .filter((w) => w.id !== job.worker_id)
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.full_name} • Rating {w.rating}★ ({w.completed_jobs_count || 0} jobs)
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Reason for Reassignment
            </label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Previous worker delayed due to motorcycle breakdown; client in urgent need."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-950/60 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={reassignMutation.isPending}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => reassignMutation.mutate()}
            disabled={reassignMutation.isPending || !selectedWorkerId}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all"
          >
            {reassignMutation.isPending ? "Reassigning..." : "Assign Technician"}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * 3. Escalate to Dispute Modal
 */
export function EscalateDisputeModal({ isOpen, onClose, job }) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [disputeAmount, setDisputeAmount] = useState(job?.final_amount || 0);

  const escalateMutation = useMutation({
    mutationFn: () =>
      marketplaceApi.escalateJobToDispute(
        job.id,
        { reason, description, disputeAmount: Number(disputeAmount) },
        user
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job", job.id] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["disputes"] });
      toast.success("Job escalated to formal dispute resolution queue");
      onClose();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to escalate dispute");
    },
  });

  if (!isOpen || !job) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-amber-500/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Escalate Job to Dispute
              </h3>
              <p className="text-[11px] text-amber-300">
                Move job #{job.code} into mediation queue
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Dispute Core Reason <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Workmanship flaw; water leak recurred after job signoff"
              required
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Disputed Escrow Amount (₹)
            </label>
            <input
              type="number"
              value={disputeAmount}
              onChange={(e) => setDisputeAmount(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Detailed Description & Incident Summary
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the complaint, employer feedback, and evidence links..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-950/60 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={escalateMutation.isPending}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => escalateMutation.mutate()}
            disabled={escalateMutation.isPending || !reason.trim()}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all"
          >
            {escalateMutation.isPending ? "Escalating..." : "Escalate to Dispute"}
          </button>
        </div>
      </div>
    </div>
  );
}
