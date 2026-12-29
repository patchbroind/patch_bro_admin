import React from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { JobStateBadge } from "@/components/common/Badge";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { formatDateTime, formatPhoneNumber } from "@/lib/formatters";
import { JOB_STATE_FLOW, JOB_LIFECYCLE_STATES } from "@/lib/constants";
import {
  ArrowLeft,
  Briefcase,
  User,
  MapPin,
  Clock,
  ShieldCheck,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  Award,
  Zap,
  Phone,
  FileText,
} from "lucide-react";

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: job, isLoading, error } = useQuery({
    queryKey: ["job", id],
    queryFn: () => marketplaceApi.getJobById(id),
  });

  if (isLoading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-rose-400">Job record not found.</p>
        <button
          onClick={() => navigate("/jobs")}
          className="px-4 py-2 bg-slate-800 rounded-lg text-xs font-semibold text-white"
        >
          Back to Jobs
        </button>
      </div>
    );
  }

  // Determine progression index in the standard lifecycle
  const currentFlowIndex = JOB_STATE_FLOW.indexOf(job.status);
  const isCancelled = job.status === JOB_LIFECYCLE_STATES.CANCELLED;
  const isExpired = job.status === JOB_LIFECYCLE_STATES.EXPIRED;

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/jobs")}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
              {job.code}
            </span>
            <JobStateBadge status={job.status} />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight pt-1">{job.title}</h2>
          <p className="text-xs text-slate-400 flex items-center gap-2">
            <span>Posted on {formatDateTime(job.created_at)}</span>
            <span>•</span>
            <span className="text-amber-400 font-medium">{job.category}</span>
          </p>
        </div>

        {job.has_job_sheet && (
          <Link
            to={`/job-sheets/${job.id}`}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-amber-500/10 flex items-center gap-2 self-start sm:self-center"
          >
            <FileText className="w-4 h-4" />
            <span>Inspect Tamper-Proof Job Sheet</span>
          </Link>
        )}
      </div>

      {/* 13-Stage Visual Lifecycle Stepper */}
      <div className="glass-card p-6 border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            13-Stage Marketplace Lifecycle Progress
          </h3>
          {isCancelled && (
            <span className="text-xs font-bold text-rose-400 flex items-center gap-1">
              <XCircle className="w-4 h-4" /> Terminated Early (Cancelled)
            </span>
          )}
          {isExpired && (
            <span className="text-xs font-bold text-neutral-400 flex items-center gap-1">
              <Clock className="w-4 h-4" /> Matching Expired
            </span>
          )}
        </div>

        {/* Stepper Scrollbar */}
        <div className="overflow-x-auto pb-4 pt-2">
          <div className="flex items-center min-w-[900px] justify-between relative">
            {/* Background line */}
            <div className="absolute top-4 left-4 right-4 h-0.5 bg-slate-800 z-0" />

            {JOB_STATE_FLOW.map((state, idx) => {
              const isDone = currentFlowIndex > idx;
              const isCurrent = currentFlowIndex === idx;
              const isPending = currentFlowIndex < idx;

              return (
                <div key={state} className="flex flex-col items-center relative z-10 w-20 text-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
                      isDone
                        ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-emerald-500/20 shadow-md"
                        : isCurrent
                        ? "bg-amber-500 text-slate-950 border-amber-300 ring-4 ring-amber-500/20 shadow-amber-500/30 shadow-lg scale-110"
                        : "bg-slate-900 text-slate-500 border-slate-700"
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span
                    className={`mt-2 text-[10px] leading-tight font-medium ${
                      isCurrent
                        ? "text-amber-300 font-bold"
                        : isDone
                        ? "text-slate-300"
                        : "text-slate-600"
                    }`}
                  >
                    {state.replace(/_/g, " ")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Grid: Details + Matching Engine Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Details & Financial Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Overview */}
          <div className="glass-card p-6 border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white tracking-tight">Scope of Work</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{job.description}</p>

            <div className="pt-4 border-t border-slate-800 flex items-start gap-2.5 text-xs text-slate-400">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-200">Site Location</p>
                <p>{job.address}</p>
              </div>
            </div>
          </div>

          {/* Financial Breakdown Card */}
          <div className="glass-card p-6 border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white tracking-tight">
                Financial Settlement & Take-Rate Breakdown
              </h3>
              <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                Payment: {job.payment_method === "CASH" ? "Cash-in-hand" : "Online Razorpay"}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>Base Job Assessment / Quote:</span>
                <CurrencyDisplay amount={job.base_quote || job.estimated_amount} />
              </div>

              {job.additional_work_amount > 0 && (
                <div className="flex items-center justify-between text-amber-300 font-medium">
                  <span>Additional Work Approved on Site:</span>
                  <CurrencyDisplay amount={job.additional_work_amount} prefix="+" />
                </div>
              )}

              <div className="flex items-center justify-between text-slate-200 font-bold pt-2 border-t border-slate-800">
                <span>Total Customer Paid:</span>
                <CurrencyDisplay amount={job.final_amount} className="text-sm text-white" />
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2 mt-3">
                <div className="flex items-center justify-between text-amber-400 font-medium">
                  <span>Platform Fee (15.0%):</span>
                  <CurrencyDisplay amount={job.platform_fee} />
                </div>
                <div className="flex items-center justify-between text-emerald-400 font-bold">
                  <span>Worker Net Earnings:</span>
                  <CurrencyDisplay amount={job.worker_earnings} />
                </div>

                <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                  {job.payment_method === "CASH" ? (
                    <p>
                      <strong>Cash Flow Rule:</strong> Customer paid {formatCurrency(job.final_amount)} cash directly to worker. Platform automatically debits {formatCurrency(job.platform_fee)} (15%) from worker's wallet balance.
                    </p>
                  ) : (
                    <p>
                      <strong>Escrow Rule:</strong> Payment captured via Razorpay online. Earnings held in escrow and withdrawable by worker after 2 business days.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Parties + Matching Engine Inspector */}
        <div className="space-y-6">
          {/* Parties Cards */}
          <div className="glass-card p-5 border-slate-800 space-y-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                Employer (Customer)
              </span>
              <p className="text-sm font-semibold text-white mt-1">{job.employer_name}</p>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                {formatPhoneNumber(job.employer_phone)}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                Assigned Skilled Worker
              </span>
              {job.worker_name ? (
                <div className="mt-1">
                  <p className="text-sm font-semibold text-emerald-400">{job.worker_name}</p>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    {formatPhoneNumber(job.worker_phone)}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-amber-400 mt-1 italic">Matching top 5 workers...</p>
              )}
            </div>
          </div>

          {/* Matching Engine Inspector */}
          <div className="glass-card p-5 border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                  Matching Engine Top 5
                </h4>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                {job.matching_result?.candidates_found || 0} Evaluated
              </span>
            </div>

            <p className="text-[11px] text-slate-400">
              Hard filtered by trade & distance radius, then ranked by rating, punctuality & proximity.
            </p>

            <div className="space-y-2">
              {job.matching_result?.dispatched_top_5?.map((candidate) => (
                <div
                  key={candidate.worker_id}
                  className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                    candidate.accepted
                      ? "bg-emerald-950/30 border-emerald-800/80 text-emerald-300"
                      : "bg-slate-950 border-slate-800 text-slate-300"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold">
                      <span className="font-mono text-slate-500">#{candidate.rank}</span>
                      <span>{candidate.name}</span>
                      {candidate.accepted && (
                        <span className="text-[9px] font-bold px-1 rounded bg-emerald-500/20 text-emerald-400">
                          ACCEPTED
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {candidate.distance_km} km away • Match score: {candidate.score}%
                    </span>
                  </div>

                  <Award className={`w-4 h-4 ${candidate.rank === 1 ? "text-amber-400" : "text-slate-600"}`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
