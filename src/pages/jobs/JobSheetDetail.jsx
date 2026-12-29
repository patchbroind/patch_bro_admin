import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import ImageLightbox from "@/components/common/ImageLightbox";
import { formatDateTime } from "@/lib/formatters";
import {
  ArrowLeft,
  Lock,
  PlusCircle,
  Camera,
  CheckCircle2,
  FileCheck,
  ShieldAlert,
  Columns,
  Eye,
  Info,
} from "lucide-react";

export default function JobSheetDetail() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const { data: jobSheet, isLoading, error } = useQuery({
    queryKey: ["job-sheet", jobId],
    queryFn: () => marketplaceApi.getJobSheetByJobId(jobId),
  });

  if (isLoading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !jobSheet) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-rose-400">No Job Sheet found for this job ID.</p>
        <button
          onClick={() => navigate("/jobs")}
          className="px-4 py-2 bg-slate-800 rounded-lg text-xs font-semibold text-white"
        >
          Back to Jobs
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
              JOB SHEET: {jobSheet.job_code}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-950 text-teal-300 border border-teal-800 flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Confirmed & Immutable</span>
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight pt-1">
            Tamper-Proof Job Sheet Inspector
          </h2>
          <p className="text-xs text-slate-400">
            Assessed by <strong>{jobSheet.worker_name}</strong> for customer{" "}
            <strong>{jobSheet.employer_name}</strong>
          </p>
        </div>

        {/* Action: View Photos Lightbox */}
        <button
          onClick={() => setLightboxOpen(true)}
          className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-amber-500/10 flex items-center gap-2 self-start sm:self-center"
        >
          <Columns className="w-4 h-4" />
          <span>Before & After Photo Comparison</span>
        </button>
      </div>

      {/* Tamper Proof Security Notice */}
      <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-xl flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1 text-slate-300">
          <p className="font-semibold text-white">
            Security Rule: Confirmed Fields & Images are Cryptographically Sealed
          </p>
          <p className="text-slate-400 leading-relaxed">
            Once signed by the employer at arrival, base scope and quote cannot be edited. Any extra tasks requested during service must follow the append-only ledger below with employer approval.
          </p>
        </div>
      </div>

      {/* Section 1: Base Tasks (IMMUTABLE) */}
      <div className="glass-card p-6 border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white tracking-tight">
              Base Job Assessment (Confirmed at Arrival)
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800">
            SEALED • IMMUTABLE
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                <th className="py-2.5 px-3">Item Description</th>
                <th className="py-2.5 px-3 text-center">Qty</th>
                <th className="py-2.5 px-3 text-right">Unit Price</th>
                <th className="py-2.5 px-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {jobSheet.base_items?.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 px-3 text-slate-200 font-medium">
                    {item.description}
                  </td>
                  <td className="py-3 px-3 text-center text-slate-400">{item.qty}</td>
                  <td className="py-3 px-3 text-right font-mono text-slate-300">
                    <CurrencyDisplay amount={item.unit_price} />
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-white">
                    <CurrencyDisplay amount={item.total} />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-800 font-semibold text-slate-300">
                <td colSpan={3} className="py-3 px-3 text-right uppercase tracking-wider text-[11px]">
                  Base Subtotal:
                </td>
                <td className="py-3 px-3 text-right font-mono font-bold text-white">
                  <CurrencyDisplay amount={jobSheet.base_subtotal} />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Section 2: Additional Work (APPEND-ONLY) */}
      <div className="glass-card p-6 border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white tracking-tight">
              Additional Work Appended During Service
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800">
            APPEND-ONLY LOG
          </span>
        </div>

        {jobSheet.additional_items?.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 italic">
            No additional work items requested or appended for this job.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-3">Extra Task / Replacement Part</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                  <th className="py-2.5 px-3 text-center">Employer Approval</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {jobSheet.additional_items?.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-3 text-slate-200 font-medium">
                      {item.description}
                      <span className="block text-[10px] text-slate-400">
                        Added {formatDateTime(item.added_at)}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center text-slate-400">{item.qty}</td>
                    <td className="py-3 px-3 text-right font-mono text-slate-300">
                      <CurrencyDisplay amount={item.unit_price} />
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-amber-300">
                      <CurrencyDisplay amount={item.total} />
                    </td>
                    <td className="py-3 px-3 text-center">
                      {item.employer_approved ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                          APPROVED BY CUSTOMER
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-950 text-yellow-400 border border-yellow-800">
                          PENDING APPROVAL
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-800 font-semibold text-slate-300">
                  <td colSpan={3} className="py-3 px-3 text-right uppercase tracking-wider text-[11px]">
                    Additional Subtotal:
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-amber-300">
                    <CurrencyDisplay amount={jobSheet.additional_subtotal} />
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Section 3: Financial Summary & Fee Breakdown */}
      <div className="glass-card p-6 border-slate-800">
        <h3 className="text-sm font-bold text-white tracking-tight mb-4">
          Final Reconciliation Statement
        </h3>

        <div className="max-w-md ml-auto space-y-2 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Base Job Subtotal:</span>
            <CurrencyDisplay amount={jobSheet.base_subtotal} />
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Additional Work Subtotal:</span>
            <CurrencyDisplay amount={jobSheet.additional_subtotal} />
          </div>
          <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800">
            <span>Gross Job Total:</span>
            <CurrencyDisplay amount={jobSheet.gross_total} />
          </div>

          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2 mt-3">
            <div className="flex justify-between text-amber-400 font-medium">
              <span>Platform Take-Rate (15.0%):</span>
              <CurrencyDisplay amount={jobSheet.platform_fee_amount} />
            </div>
            <div className="flex justify-between text-emerald-400 font-bold text-sm">
              <span>Worker Net Earnings:</span>
              <CurrencyDisplay amount={jobSheet.worker_net_payout} />
            </div>
          </div>
        </div>
      </div>

      {/* Photo Comparison Modal */}
      <ImageLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={`Inspection Photos • ${jobSheet.job_code}`}
        beforePhotos={jobSheet.before_photos || []}
        afterPhotos={jobSheet.after_photos || []}
      />
    </div>
  );
}
