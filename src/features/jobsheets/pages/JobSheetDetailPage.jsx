import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Lock,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  User,
  Phone,
  FileText,
  AlertTriangle,
  ExternalLink,
  Briefcase,
  Sparkles,
  ClipboardList,
} from "lucide-react";
import { useJobSheet, useAddJobSheetNote } from "../hooks/useJobSheet";
import { JobSheetItemsTable } from "../components/JobSheetItemsTable";
import { BeforeAfterEvidenceViewer } from "../components/BeforeAfterEvidenceViewer";
import { AdminSupportNotes } from "../components/AdminSupportNotes";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { formatDateTime } from "@/lib/formatters";
import { DetailSkeleton } from "@/components/ui/Skeleton";


export function JobSheetDetailPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const { data: jobSheet, isLoading, error } = useJobSheet(jobId);
  const addNoteMutation = useAddJobSheetNote();

  if (isLoading) {
    return <DetailSkeleton />;
  }


  if (error || !jobSheet) {
    return (
      <div className="p-12 text-center rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 max-w-lg mx-auto">
        <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
        <div className="text-lg font-bold text-white">Job Sheet Record Not Found</div>
        <p className="text-xs text-slate-400">
          The requested job sheet reference does not exist or has not been generated yet for this job.
        </p>
        <Button variant="outline" size="sm" onClick={() => navigate("/jobsheets")}>
          Return to Registry
        </Button>
      </div>
    );
  }

  const handleAddNote = async (noteText) => {
    await addNoteMutation.mutateAsync({
      jobSheetId: jobSheet.id,
      noteText,
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Breadcrumb / Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Go Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-brand-400">
                JOB SHEET: {jobSheet.id}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                SEALED & CONFIRMED
              </span>
            </div>
            <h1 className="text-xl font-black text-white tracking-tight mt-0.5">
              Confirmed On-Site Assessment & Scope
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {jobSheet.job_id && (
            <Link to={`/jobs/${jobSheet.job_id}`}>
              <Button
                variant="outline"
                size="sm"
                className="border-slate-700 hover:border-brand-500/40"
                rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
              >
                View Job {jobSheet.job_code}
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Database Trigger Immutability Notice Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-indigo-950/40 border border-emerald-500/30 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-2">
              <span>Legal Immutability Enforced</span>
              <span className="font-mono text-[10px] text-emerald-400 bg-emerald-950 px-1.5 py-0.2 rounded border border-emerald-800">
                PostgreSQL Trigger: trg_job_sheets_immutable_update
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
              Base line items and financial splits agreed upon arrival are permanently locked. Additional work can only be appended sequentially with client approval. Administrative actions are strictly non-destructive.
            </p>
          </div>
        </div>
      </div>

      {/* Participants & Verification Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Field Technician */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-brand-400" />
            <span>Assigned Field Technician</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <Avatar name={jobSheet.worker_name} size="md" className="ring-1 ring-slate-700 font-bold" />
            <div>
              <div className="text-sm font-bold text-white">{jobSheet.worker_name}</div>
              <div className="text-xs text-slate-400 font-mono flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-500" />
                <span>{jobSheet.worker_phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer / Employer */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-indigo-400" />
            <span>Customer Sign-Off</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <Avatar name={jobSheet.employer_name} size="md" className="ring-1 ring-slate-700 font-bold" />
            <div>
              <div className="text-sm font-bold text-white">{jobSheet.employer_name}</div>
              <div className="text-xs text-slate-400 font-mono flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-500" />
                <span>{jobSheet.employer_phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security & OTP Verification */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>OTP Verification Seal</span>
          </div>
          <div className="pt-1 text-xs space-y-1">
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Security Code:</span>
              <span className="font-mono font-bold text-emerald-400">Verified (OTP)</span>
            </div>
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <span>Confirmed At:</span>
              <span className="font-mono text-slate-300">
                {jobSheet.confirmed_at ? formatDateTime(jobSheet.confirmed_at) : "Confirmed"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Base Items & Append-Only Tasks Table */}
      <div className="space-y-2">
        <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-brand-400" />
          <span>Scope of Work Breakdown & Line Items</span>
        </h2>
        <JobSheetItemsTable
          baseItems={jobSheet.base_items || []}
          additionalItems={jobSheet.additional_items || []}
          baseSubtotal={jobSheet.base_subtotal || 0}
          additionalSubtotal={jobSheet.additional_subtotal || 0}
          grossTotal={jobSheet.gross_total || 0}
          platformFeePercent={jobSheet.platform_fee_percent || 15}
          platformFeeAmount={jobSheet.platform_fee_amount || 0}
          workerNetPayout={jobSheet.worker_net_payout || 0}
          otpCode={jobSheet.otp_code}
          otpVerifiedAt={jobSheet.otp_verified_at || jobSheet.confirmed_at}
        />
      </div>

      {/* Technician Notes Card */}
      {jobSheet.technician_notes && (
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
          <div className="text-xs font-bold text-slate-300 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-400" />
            <span>Technician Diagnostic Notes & Observations</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed pl-6 border-l-2 border-brand-500/50 italic">
            "{jobSheet.technician_notes}"
          </p>
        </div>
      )}

      {/* 2. Before & After Photographic Evidence */}
      <div className="space-y-2 pt-2">
        <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>Before & After Photographic Inspection</span>
        </h2>
        <BeforeAfterEvidenceViewer
          beforePhotos={jobSheet.before_photos || []}
          afterPhotos={jobSheet.after_photos || []}
        />
      </div>

      {/* 3. Administrative Support Notes (Append-Only) */}
      <div className="space-y-2 pt-2">
        <AdminSupportNotes
          jobSheetId={jobSheet.id}
          notes={jobSheet.admin_notes || []}
          onAddNote={handleAddNote}
          isSubmitting={addNoteMutation.isPending}
        />
      </div>
    </div>
  );
}

export default JobSheetDetailPage;
