import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/stores/authStore";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { DisputeStatusBadge, JobStateBadge } from "@/components/common/Badge";
import ImageLightbox from "@/components/common/ImageLightbox";
import Modal from "@/components/common/Modal";
import { formatDateTime, formatPhoneNumber } from "@/lib/formatters";
import { toast } from "sonner";
import {
  ArrowLeft,
  Scale,
  ShieldCheck,
  FileText,
  AlertTriangle,
  User,
  CheckCircle,
  XCircle,
  ExternalLink,
  Eye,
} from "lucide-react";

export default function DisputeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [resolutionModalOpen, setResolutionModalOpen] = useState(false);
  const [resolutionType, setResolutionType] = useState("REFUND_EMPLOYER");
  const [refundAmount, setRefundAmount] = useState(0);
  const [workerAmount, setWorkerAmount] = useState(0);
  const [notes, setNotes] = useState("");
  const [reason, setReason] = useState("");
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const { data: dispute, isLoading, error } = useQuery({
    queryKey: ["dispute", id],
    queryFn: () => marketplaceApi.getDisputeById(id),
  });

  const resolveMutation = useMutation({
    mutationFn: (data) =>
      marketplaceApi.resolveDispute(
        id,
        {
          resolutionType: data.type,
          refundAmount: data.refund,
          workerAmount: data.worker,
          notes: data.notes,
        },
        data.reason,
        user
      ),
    onSuccess: () => {
      queryClient.invalidateQueries(["dispute", id]);
      queryClient.invalidateQueries(["disputes"]);
      queryClient.invalidateQueries(["dashboard-stats"]);
      setResolutionModalOpen(false);
      toast.success("Dispute officially resolved and financial audit logged!");
    },
    onError: (err) => toast.error(err.message || "Failed to resolve dispute"),
  });

  if (isLoading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !dispute) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-rose-400">Dispute case not found.</p>
        <button
          onClick={() => navigate("/disputes")}
          className="px-4 py-2 bg-slate-800 rounded-lg text-xs font-semibold text-white"
        >
          Back to Disputes
        </button>
      </div>
    );
  }

  const isResolved = dispute.status.startsWith("RESOLVED") || dispute.status === "DISMISSED";

  const handleOpenResolution = () => {
    setRefundAmount(dispute.dispute_amount);
    setWorkerAmount(0);
    setResolutionModalOpen(true);
  };

  const handleExecuteResolution = () => {
    if (!reason || reason.trim().length < 5) {
      toast.error("Please enter a mandatory audit reason of at least 5 characters.");
      return;
    }

    resolveMutation.mutate({
      type: resolutionType,
      refund: Number(refundAmount),
      worker: Number(workerAmount),
      notes,
      reason,
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/disputes")}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
              DISPUTE: {dispute.id}
            </span>
            <DisputeStatusBadge status={dispute.status} />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight pt-1">
            {dispute.reason}
          </h2>
          <p className="text-xs text-slate-400">
            Filed by <strong>{dispute.employer_name}</strong> against{" "}
            <strong>{dispute.worker_name}</strong> on {formatDateTime(dispute.created_at)}
          </p>
        </div>

        {!isResolved && (
          <button
            onClick={handleOpenResolution}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-amber-500/10 flex items-center gap-2 self-start sm:self-center"
          >
            <Scale className="w-4 h-4" />
            <span>Arbitrate & Settle Dispute</span>
          </button>
        )}
      </div>

      {/* Grid: Complaint vs Evidence & Job Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Claim Details & Cross Examination */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Claim */}
          <div className="glass-card p-6 border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white tracking-tight">
                Employer Complaint Statement
              </h3>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Disputed Escrow:</span>
                <CurrencyDisplay
                  amount={dispute.dispute_amount}
                  className="font-bold text-white font-mono"
                />
              </div>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              "{dispute.description}"
            </p>

            {/* Evidence photos */}
            {dispute.evidence_urls?.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-xs font-semibold text-slate-300">
                  Customer Submitted Evidence
                </span>
                <div className="flex gap-3">
                  {dispute.evidence_urls.map((url, i) => (
                    <div
                      key={i}
                      className="w-40 aspect-video rounded-lg overflow-hidden border border-slate-700 bg-black/40"
                    >
                      <img src={url} alt="Dispute evidence" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Job Sheet Cross-Examination */}
          {dispute.job_sheet && (
            <div className="glass-card p-6 border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-bold text-white tracking-tight">
                    Original Signed Job Sheet ({dispute.job_sheet.job_code})
                  </h3>
                </div>
                <Link
                  to={`/job-sheets/${dispute.job_id}`}
                  className="text-xs text-amber-400 hover:underline flex items-center gap-1"
                >
                  <span>Full Job Sheet</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              <div className="space-y-2 text-xs">
                <p className="text-slate-400 font-medium">Confirmed Scope Tasks:</p>
                <div className="space-y-1.5">
                  {dispute.job_sheet.base_items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800"
                    >
                      <span className="text-slate-200">{item.description}</span>
                      <CurrencyDisplay amount={item.total} className="font-bold text-white font-mono" />
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 mt-3 text-slate-300">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Technician Work Notes
                  </span>
                  <p>{dispute.job_sheet.technician_notes}</p>
                </div>
              </div>
            </div>
          )}

          {/* Resolution Result if resolved */}
          {dispute.resolution && (
            <div className="glass-card p-6 border-emerald-800/60 bg-emerald-950/20 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <CheckCircle className="w-4 h-4" />
                <span>Arbitration Settle Agreement</span>
              </div>
              <div className="text-xs text-slate-300 space-y-1.5">
                <p>
                  <strong>Resolution Type:</strong> {dispute.resolution.type}
                </p>
                <p>
                  <strong>Customer Refund:</strong> {formatCurrency(dispute.resolution.refund_amount)}
                </p>
                <p>
                  <strong>Worker Payout:</strong> {formatCurrency(dispute.resolution.worker_amount)}
                </p>
                <p>
                  <strong>Arbitrator Notes:</strong> {dispute.resolution.notes}
                </p>
                <p className="text-[11px] text-slate-400 pt-1">
                  Resolved by {dispute.resolution.resolved_by} on {formatDateTime(dispute.resolution.resolved_at)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Parties Information */}
        <div className="space-y-6">
          <div className="glass-card p-5 border-slate-800 space-y-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                Employer (Complainant)
              </span>
              <p className="text-sm font-semibold text-white mt-1">{dispute.employer_name}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {formatPhoneNumber(dispute.employer_phone)}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                Technician (Respondent)
              </span>
              <p className="text-sm font-semibold text-emerald-400 mt-1">{dispute.worker_name}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {formatPhoneNumber(dispute.worker_phone)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Resolution Action Modal */}
      <Modal
        isOpen={resolutionModalOpen}
        onClose={() => setResolutionModalOpen(false)}
        title="Dispute Arbitration & Fund Settlement"
        subtitle={`Case ID: ${dispute.id} • Escrow Amount: ${formatCurrency(dispute.dispute_amount)}`}
        footer={
          <>
            <button
              onClick={() => setResolutionModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              onClick={handleExecuteResolution}
              disabled={resolveMutation.isPending}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 disabled:opacity-50 flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Confirm Resolution & Write Audit</span>
            </button>
          </>
        }
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1 uppercase tracking-wider text-[11px]">
              Arbitration Ruling
            </label>
            <select
              value={resolutionType}
              onChange={(e) => {
                const t = e.target.value;
                setResolutionType(t);
                if (t === "REFUND_EMPLOYER") {
                  setRefundAmount(dispute.dispute_amount);
                  setWorkerAmount(0);
                } else if (t === "PAID_WORKER") {
                  setRefundAmount(0);
                  setWorkerAmount(dispute.dispute_amount);
                } else if (t === "SPLIT") {
                  setRefundAmount(dispute.dispute_amount / 2);
                  setWorkerAmount(dispute.dispute_amount / 2);
                }
              }}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="REFUND_EMPLOYER">Full Refund to Employer (100%)</option>
              <option value="PAID_WORKER">Full Payout to Worker (100%)</option>
              <option value="SPLIT">Custom Split Settlement</option>
              <option value="DISMISSED">Dismiss Dispute (No Payout)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Employer Refund (₹)
              </label>
              <input
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Worker Payout (₹)
              </label>
              <input
                type="number"
                value={workerAmount}
                onChange={(e) => setWorkerAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Arbitration Ruling Findings
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Cross-examined Job Sheet photo timestamps; worker did not replace valve as claimed..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1 uppercase tracking-wider text-[11px]">
              Mandatory Audit Reason <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Permanent audit justification for this financial settlement..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
