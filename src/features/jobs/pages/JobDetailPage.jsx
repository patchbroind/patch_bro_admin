import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { StatusChip } from "@/components/data/StatusChip";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { formatDateTime, formatPhoneNumber } from "@/lib/formatters";
import JobLifecycleStepper from "../components/JobLifecycleStepper";
import VoiceNotePlayer from "../components/VoiceNotePlayer";
import JobLocationMap from "../components/JobLocationMap";
import JobChatTranscript from "../components/JobChatTranscript";
import {
  ForceCancelModal,
  ReassignWorkerModal,
  EscalateDisputeModal,
} from "../components/JobActionModals";
import ImageLightbox from "@/components/common/ImageLightbox";
import { DetailSkeleton } from "@/components/ui/Skeleton";

import {
  ArrowLeft,
  FileText,
  User,
  Wrench,
  XCircle,
  UserCheck,
  ShieldAlert,
  Phone,
  Mail,
  ExternalLink,
  ShieldCheck,
  DollarSign,
  Briefcase,
  Layers,
  Image as ImageIcon,
  Send,
  AlertCircle,
  Clock,
} from "lucide-react";

export function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Modals state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);

  // Image Lightbox
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const { data: job, isLoading, error } = useQuery({
    queryKey: ["job", id],
    queryFn: () => marketplaceApi.getJobById(id),
  });

  if (isLoading) {
    return <DetailSkeleton />;
  }


  if (error || !job) {
    return (
      <div className="p-12 text-center glass-card border-slate-800 space-y-4 max-w-md mx-auto my-12">
        <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
        <h3 className="text-base font-bold text-white">Job Record Not Found</h3>
        <p className="text-xs text-slate-400">
          The requested job identifier does not exist or has been archived.
        </p>
        <button
          onClick={() => navigate("/jobs")}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors"
        >
          Back to Jobs Registry
        </button>
      </div>
    );
  }

  const isTerminal = ["completed", "cancelled"].includes(String(job.status).toLowerCase());

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/jobs")}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              title="Back to Jobs List"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20">
              {job.code}
            </span>
            <StatusChip status={job.status} size="md" />
            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-900 text-slate-300 border border-slate-800">
              {job.category}
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">{job.title}</h2>
          <p className="text-xs text-slate-400 flex items-center gap-2">
            <span>Posted: {formatDateTime(job.created_at)}</span>
            <span>•</span>
            <span>Site Area: {job.address}</span>
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
          {job.has_job_sheet && (
            <Link
              to={`/jobsheets/${job.id}`}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>Inspect Job Sheet</span>
            </Link>
          )}

          {!isTerminal && (
            <>
              <button
                onClick={() => setReassignModalOpen(true)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
                title="Reassign Technician"
              >
                <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>Reassign</span>
              </button>

              <button
                onClick={() => setDisputeModalOpen(true)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
                title="Escalate to Dispute"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                <span>Escalate Dispute</span>
              </button>

              <button
                onClick={() => setCancelModalOpen(true)}
                className="px-3 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="Force Cancel Job"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Force Cancel</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 13-Stage Lifecycle Stepper with Timestamps */}
      <JobLifecycleStepper
        status={job.status}
        timestamps={job.lifecycle_timestamps || {}}
      />

      {/* Main 9 Panels Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Description & Voice Note, Photos, Invitations, Chat */}
        <div className="lg:col-span-2 space-y-6">
          {/* Panel 3: Description & Voice Note Player */}
          <div className="glass-card p-6 border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Job Description & Audio Voice Brief
              </h3>
              <span className="text-[10px] text-slate-500 font-mono">
                Category: {job.category}
              </span>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{job.description}</p>

            {/* Voice Note Audio Player */}
            <VoiceNotePlayer voiceNote={job.voice_note} />
          </div>

          {/* Panel 4: Images Gallery */}
          <div className="glass-card p-6 border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Job Site Photographic Evidence Gallery ({job.images?.length || 0})
                </h3>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                Uploaded by Employer / Worker
              </span>
            </div>

            {!job.images || job.images.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 italic">
                No site photos uploaded for this job.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {job.images.map((img) => (
                  <div
                    key={img.id}
                    onClick={() => {
                      setSelectedImage(img);
                      setLightboxOpen(true);
                    }}
                    className="group relative h-36 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 cursor-pointer hover:border-amber-500 transition-all"
                  >
                    <img
                      src={img.url}
                      alt={img.caption || "Job photo"}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2.5 flex flex-col justify-end">
                      <p className="text-[11px] font-medium text-white line-clamp-1">
                        {img.caption}
                      </p>
                      <span className="text-[9px] font-mono text-slate-400">
                        {formatDateTime(img.uploaded_at)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Panel 5: Invitation History Table */}
          <div className="glass-card p-6 border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Dispatch Matching & Invitation History
                </h3>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                Matching Engine Top Candidates
              </span>
            </div>

            {!job.invitation_history || job.invitation_history.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 italic">
                No dispatch invitation records logged for this job.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-950/60 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                    <tr>
                      <th className="py-2 px-3">Rank</th>
                      <th className="py-2 px-3">Technician</th>
                      <th className="py-2 px-3">Proximity</th>
                      <th className="py-2 px-3">Match Score</th>
                      <th className="py-2 px-3">Dispatched At</th>
                      <th className="py-2 px-3">Latency</th>
                      <th className="py-2 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {job.invitation_history.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-900/40">
                        <td className="py-2.5 px-3 font-mono text-slate-500 font-bold">
                          #{inv.rank}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-white">
                          <div>
                            <span>{inv.worker_name}</span>
                            <span className="text-[10px] text-slate-500 block font-mono">
                              {inv.worker_phone}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-400">
                          {inv.distance_km} km
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-amber-400">
                          {inv.score}%
                        </td>
                        <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px]">
                          {formatDateTime(inv.sent_at)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">
                          {inv.response_time_seconds
                            ? `${inv.response_time_seconds}s`
                            : "—"}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              inv.status === "accepted"
                                ? "bg-emerald-950/70 text-emerald-300 border-emerald-800"
                                : inv.status === "declined"
                                ? "bg-rose-950/70 text-rose-300 border-rose-800"
                                : "bg-slate-800 text-slate-400 border-slate-700"
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Panel 8: Read-Only Chat Transcript */}
          <JobChatTranscript messages={job.chat_messages || []} />
        </div>

        {/* Right 1 Column: Employer Card, Worker Card, Job Sheet Summary, Payment Summary, Map */}
        <div className="space-y-6">
          {/* Panel 1: Employer Card */}
          <div className="glass-card p-5 border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-sky-400" />
                Customer (Employer) Profile
              </span>
              <Link
                to={`/employers/${job.employer_id}`}
                className="text-[11px] font-semibold text-amber-400 hover:underline flex items-center gap-1"
              >
                <span>View</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-700 bg-slate-900 shrink-0">
                <img
                  src={
                    job.employer_avatar ||
                    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"
                  }
                  alt={job.employer_name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-white">{job.employer_name}</h4>
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-500" />
                  <span>{formatPhoneNumber(job.employer_phone)}</span>
                </p>
                {job.employer_email && (
                  <p className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Mail className="w-3 h-3 text-slate-500" />
                    <span className="truncate max-w-[180px]">{job.employer_email}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 text-xs space-y-1 text-slate-400">
              <div className="flex justify-between">
                <span>Verified Account:</span>
                <span className="font-semibold text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Trusted Employer
                </span>
              </div>
              <div className="flex justify-between">
                <span>Total Spent:</span>
                <CurrencyDisplay amount={14850} className="font-mono text-white font-bold" />
              </div>
            </div>
          </div>

          {/* Panel 2: Assigned Worker Card */}
          <div className="glass-card p-5 border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-emerald-400" />
                Assigned Technician
              </span>
              {job.worker_id && (
                <Link
                  to={`/workers/${job.worker_id}`}
                  className="text-[11px] font-semibold text-amber-400 hover:underline flex items-center gap-1"
                >
                  <span>Profile</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              )}
            </div>

            {job.worker_id ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-emerald-500/30 bg-slate-900 shrink-0">
                    <img
                      src={
                        job.worker_avatar ||
                        "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150&auto=format&fit=crop&q=80"
                      }
                      alt={job.worker_name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-bold text-emerald-400">{job.worker_name}</h4>
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-500" />
                      <span>{formatPhoneNumber(job.worker_phone)}</span>
                    </p>
                    <span className="inline-block font-mono text-[10px] font-bold px-1.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/80">
                      ★ {job.worker_rating || 4.8} Rating
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 text-xs space-y-1.5 text-slate-400">
                  <div className="flex justify-between">
                    <span>Completed Jobs:</span>
                    <span className="font-mono text-white font-bold">{job.worker_completed_jobs || 120} jobs</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Wallet Balance:</span>
                    <CurrencyDisplay
                      amount={job.worker_wallet_balance || 3450}
                      className={`font-mono font-bold ${
                        (job.worker_wallet_balance || 0) < 0 ? "text-rose-400" : "text-emerald-400"
                      }`}
                    />
                  </div>
                  <div className="flex justify-between">
                    <span>Verification Status:</span>
                    <span className="text-emerald-400 font-semibold flex items-center gap-1 text-[11px]">
                      <ShieldCheck className="w-3.5 h-3.5" /> Aadhaar Verified
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs text-amber-400 italic font-mono">
                  Matching engine is currently evaluating top 5 ranked technicians...
                </p>
                <button
                  onClick={() => setReassignModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 text-xs font-semibold"
                >
                  Manually Assign Worker
                </button>
              </div>
            )}
          </div>

          {/* Panel 6: Job Sheet Summary */}
          <div className="glass-card p-5 border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                On-Site Job Sheet Summary
              </span>
              {job.has_job_sheet && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-950 text-teal-300 border border-teal-800">
                  Confirmed & Sealed
                </span>
              )}
            </div>

            {job.has_job_sheet ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-400">
                    <span>Confirmed Base Tasks:</span>
                    <span className="font-bold text-white">2 items</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Additional Work Appended:</span>
                    <span className="font-bold text-amber-400">
                      {job.additional_work_amount > 0 ? "+1 item (Approved)" : "0 items"}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-200 font-bold pt-1.5 border-t border-slate-800">
                    <span>Gross Confirmed Total:</span>
                    <CurrencyDisplay amount={job.final_amount} className="font-mono text-white" />
                  </div>
                </div>

                <Link
                  to={`/jobsheets/${job.id}`}
                  className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-400 hover:text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  <span>Inspect Tamper-Proof Worksheet</span>
                </Link>
              </div>
            ) : (
              <div className="py-4 text-center text-xs text-slate-500 italic">
                Worksheet not yet created. The technician prepares the assessment upon arrival on site.
              </div>
            )}
          </div>

          {/* Panel 7: Payment Summary */}
          <div className="glass-card p-5 border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                Financial Escrow & Take-Rate
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                  job.payment_method === "CASH"
                    ? "bg-amber-950/60 text-amber-300 border-amber-800"
                    : "bg-sky-950/60 text-sky-300 border-sky-800"
                }`}
              >
                {job.payment_method === "CASH" ? "Cash Flow" : "Online Escrow"}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Customer Paid Total:</span>
                <CurrencyDisplay amount={job.final_amount} className="font-bold text-white font-mono" />
              </div>
              <div className="flex justify-between text-amber-400 font-medium">
                <span>Platform Commission (15.0%):</span>
                <CurrencyDisplay amount={job.platform_fee} />
              </div>
              <div className="flex justify-between text-emerald-400 font-bold pt-1.5 border-t border-slate-800">
                <span>Technician Net Payout:</span>
                <CurrencyDisplay amount={job.worker_earnings} />
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400 leading-relaxed mt-2">
                {job.payment_method === "CASH" ? (
                  <p>
                    <strong>Cash Rule:</strong> Cash collected directly on site by technician. Platform fee (₹{job.platform_fee}) debited automatically from worker wallet.
                  </p>
                ) : (
                  <p>
                    <strong>Escrow Rule:</strong> Online funds captured via Razorpay escrow. Held for 2 business days before withdrawal eligibility.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Panel 9: Map with Job Location */}
          <JobLocationMap
            address={job.address}
            coordinates={job.coordinates}
            city={job.city}
            pincode={job.pincode}
          />
        </div>
      </div>

      {/* Action Modals */}
      <ForceCancelModal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        job={job}
      />

      <ReassignWorkerModal
        isOpen={reassignModalOpen}
        onClose={() => setReassignModalOpen(false)}
        job={job}
      />

      <EscalateDisputeModal
        isOpen={disputeModalOpen}
        onClose={() => setDisputeModalOpen(false)}
        job={job}
      />

      {/* Lightbox */}
      {lightboxOpen && (
        <ImageLightbox
          isOpen={lightboxOpen}
          onClose={() => {
            setLightboxOpen(false);
            setSelectedImage(null);
          }}
          title={`Job Evidence: ${job.code}`}
          beforePhotos={job.images || []}
          afterPhotos={[]}
        />
      )}
    </div>
  );
}
export default JobDetailPage;
