import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft, Scale, CheckCircle, AlertTriangle, User, Briefcase,
  FileText, CreditCard, Lock, ChevronRight,
} from "lucide-react";

import { disputesService } from "@/services/disputesService";
import { useAuthStore } from "@/store";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import DisputeSlaTimer from "../components/DisputeSlaTimer";
import DisputeClaimsComparison from "../components/DisputeClaimsComparison";
import DisputeInternalNotes from "../components/DisputeInternalNotes";
import DisputeResolutionModal from "../components/DisputeResolutionModal";
import { DetailSkeleton } from "@/components/ui/Skeleton";


const STATUS_COLORS = {
  OPEN: "bg-rose-950 text-rose-300 border-rose-800",
  UNDER_REVIEW: "bg-amber-950 text-amber-300 border-amber-800",
  RESOLVED: "bg-emerald-950 text-emerald-300 border-emerald-800",
  CLOSED: "bg-slate-800 text-slate-400 border-slate-700",
  DISMISSED: "bg-slate-800 text-slate-400 border-slate-700",
};

const PRIORITY_COLORS = {
  URGENT: "bg-rose-950 text-rose-300 border-rose-800",
  HIGH: "bg-orange-950 text-orange-300 border-orange-800",
  MEDIUM: "bg-amber-950 text-amber-300 border-amber-800",
  LOW: "bg-slate-800 text-slate-400 border-slate-700",
};

export function DisputeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const { data: dispute, isLoading } = useQuery({
    queryKey: ["dispute", id],
    queryFn: () => disputesService.getById(id),
    enabled: Boolean(id),
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [addingNote, setAddingNote] = useState(false);

  const isResolvable = dispute && ["OPEN", "UNDER_REVIEW"].includes(dispute.status);

  const handleResolve = async (data) => {
    setResolving(true);
    try {
      await disputesService.resolve(
        id,
        {
          resolutionType: data.type,
          refundAmount: data.refund,
          workerAmount: data.worker,
          notes: data.notes,
        },
        data.reason,
        user
      );
      queryClient.invalidateQueries(["dispute", id]);
      queryClient.invalidateQueries(["disputes"]);
      setModalOpen(false);
      toast.success("Dispute officially resolved and financial audit logged!");
    } catch (e) {
      toast.error(e.message || "Failed to resolve dispute");
    } finally {
      setResolving(false);
    }
  };

  const handleAddNote = async (noteText) => {
    setAddingNote(true);
    try {
      await disputesService.addNote(id, noteText, user);
      queryClient.invalidateQueries(["dispute", id]);
      toast.success("Internal note added to dispute thread.");
    } catch (e) {
      toast.error("Failed to save note");
    } finally {
      setAddingNote(false);
    }
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }


  if (!dispute) {
    return (
      <div className="p-8 text-center text-rose-400 space-y-2">
        <AlertTriangle className="w-10 h-10 mx-auto opacity-50" />
        <p>Dispute not found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/disputes")}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-mono text-xs font-bold text-brand-400">{dispute.id}</span>
              <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${PRIORITY_COLORS[dispute.priority] || PRIORITY_COLORS.LOW}`}>
                {dispute.priority}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_COLORS[dispute.status] || STATUS_COLORS.CLOSED}`}>
                {dispute.status?.replace(/_/g, " ")}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">{dispute.reason}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{dispute.job_code} · Raised {formatDateTime(dispute.created_at)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DisputeSlaTimer deadline={dispute.sla_deadline} />
          {isResolvable && (
            <button
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors shadow-lg shadow-brand-500/20"
            >
              <Scale className="w-4 h-4" />
              Arbitrate Dispute
            </button>
          )}
        </div>
      </div>

      {/* Parties */}
      <div className="grid grid-cols-2 gap-4">
        <PartyCard
          label="Customer"
          name={dispute.employer_name}
          phone={dispute.employer_phone}
          icon={<User className="w-4 h-4 text-sky-400" />}
          iconBg="bg-sky-950/40 border-sky-800"
          color="sky"
        />
        <PartyCard
          label="Technician"
          name={dispute.worker_name}
          phone={dispute.worker_phone}
          icon={<Briefcase className="w-4 h-4 text-emerald-400" />}
          iconBg="bg-emerald-950/40 border-emerald-800"
          color="emerald"
        />
      </div>

      {/* Dispute Amount */}
      <div className="bg-slate-900/60 rounded-xl border border-slate-800 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-rose-950/50 border border-rose-800">
            <CreditCard className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Disputed Amount in Escrow</p>
            <p className="text-2xl font-bold text-white font-mono">
              {formatCurrency(dispute.dispute_amount)}
            </p>
          </div>
        </div>
        <div className="text-right text-xs text-slate-500">
          <p>Category: <span className="text-slate-300">{dispute.category?.replace(/_/g, " ").toUpperCase()}</span></p>
          <p className="mt-0.5">SLA: {dispute.sla_hours}h turnaround</p>
        </div>
      </div>

      {/* Claims Comparison */}
      <Section title="Claims & Evidence" icon={<FileText className="w-4 h-4 text-slate-400" />}>
        <DisputeClaimsComparison dispute={dispute} />
      </Section>

      {/* Job Sheet Summary (if available) */}
      {dispute.job_sheet && (
        <Section title="Job Sheet (Locked)" icon={<Lock className="w-4 h-4 text-amber-400" />}>
          <JobSheetSummary jobSheet={dispute.job_sheet} />
        </Section>
      )}

      {/* Resolution */}
      {dispute.resolution && (
        <Section title="Resolution Ruling" icon={<CheckCircle className="w-4 h-4 text-emerald-400" />}>
          <ResolutionSummary resolution={dispute.resolution} />
        </Section>
      )}

      {/* Internal Notes */}
      <Section title="Investigation Notes" icon={<FileText className="w-4 h-4 text-violet-400" />}>
        <DisputeInternalNotes
          notes={dispute.internal_notes || []}
          onAddNote={handleAddNote}
          isSubmitting={addingNote}
        />
      </Section>

      <DisputeResolutionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        dispute={dispute}
        onResolve={handleResolve}
        isLoading={resolving}
      />
    </div>
  );
}

function Section({ title, icon, children }) {
  return (
    <div className="space-y-3">
      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-300">
        {icon} {title}
      </h3>
      {children}
    </div>
  );
}

function PartyCard({ label, name, phone, icon, iconBg, color }) {
  return (
    <div className="bg-slate-900/60 rounded-xl border border-slate-800 px-4 py-3 flex items-center gap-3">
      <div className={`p-2 rounded-lg border ${iconBg}`}>{icon}</div>
      <div>
        <p className="text-[10px] text-slate-500 uppercase font-semibold">{label}</p>
        <p className="text-sm font-bold text-white">{name}</p>
        <p className="text-xs text-slate-500 font-mono">{phone}</p>
      </div>
    </div>
  );
}

function JobSheetSummary({ jobSheet }) {
  if (!jobSheet) return null;
  const items = [...(jobSheet.original_items || []), ...(jobSheet.additional_items || [])];
  return (
    <div className="bg-slate-900/60 rounded-xl border border-slate-800 overflow-hidden">
      <table className="w-full text-xs">
        <thead className="bg-slate-800/60">
          <tr>
            <th className="px-4 py-2 text-left text-slate-400 font-semibold">Item</th>
            <th className="px-4 py-2 text-right text-slate-400 font-semibold">Amount</th>
            <th className="px-4 py-2 text-center text-slate-400 font-semibold">Type</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i} className="border-t border-slate-800/50">
              <td className="px-4 py-2 text-slate-200">{item.description}</td>
              <td className="px-4 py-2 text-right font-mono text-white">{formatCurrency(item.amount)}</td>
              <td className="px-4 py-2 text-center">
                {item.type === "original" ? (
                  <span className="flex items-center justify-center gap-1 text-slate-500">
                    <Lock className="w-3 h-3" /> Original
                  </span>
                ) : (
                  <span className="text-amber-400">Additional</span>
                )}
              </td>
            </tr>
          ))}
          <tr className="border-t border-slate-700 bg-slate-800/30">
            <td className="px-4 py-2 font-bold text-white">Total</td>
            <td className="px-4 py-2 text-right font-bold font-mono text-brand-400">
              {formatCurrency(jobSheet.final_total || jobSheet.subtotal)}
            </td>
            <td />
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function ResolutionSummary({ resolution }) {
  const typeColors = {
    REFUND_EMPLOYER: "text-rose-400",
    PAID_WORKER: "text-emerald-400",
    SPLIT: "text-amber-400",
    DISMISSED: "text-slate-400",
    SPLIT_SETTLEMENT: "text-amber-400",
  };
  return (
    <div className="bg-emerald-950/20 rounded-xl border border-emerald-900/50 px-5 py-4 space-y-3">
      <div className="flex items-center gap-2">
        <CheckCircle className="w-4 h-4 text-emerald-400" />
        <span className={`font-bold text-sm ${typeColors[resolution.type] || "text-white"}`}>
          {resolution.type?.replace(/_/g, " ")}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-4 text-xs">
        <div>
          <p className="text-slate-500">Customer Refund</p>
          <p className="font-bold font-mono text-rose-300">{formatCurrency(resolution.refund_amount || 0)}</p>
        </div>
        <div>
          <p className="text-slate-500">Worker Payout</p>
          <p className="font-bold font-mono text-emerald-300">{formatCurrency(resolution.worker_amount || 0)}</p>
        </div>
        <div>
          <p className="text-slate-500">Resolved By</p>
          <p className="font-bold text-slate-200">{resolution.resolved_by}</p>
        </div>
      </div>
      {resolution.notes && (
        <p className="text-xs text-slate-400 italic border-t border-emerald-900/30 pt-2">"{resolution.notes}"</p>
      )}
      <p className="text-[10px] text-slate-600">{formatDateTime(resolution.resolved_at)}</p>
    </div>
  );
}

export default DisputeDetailPage;
