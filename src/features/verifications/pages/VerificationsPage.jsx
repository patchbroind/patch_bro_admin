import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { workersService } from "@/services/workersService";
import { useAuthStore } from "@/store";
import { toast } from "sonner";

// UI Components
import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { StatusChip } from "@/components/ui/StatusChip";
import { TableSkeleton } from "@/components/ui/Skeleton";

import { DocumentImageViewer } from "../components/DocumentImageViewer";
import { VerificationReviewModal } from "../components/VerificationReviewModal";
import { formatDate, formatPhoneNumber } from "@/lib/formatters";

// Icons
import {
  ShieldCheck,
  ShieldAlert,
  FileText,
  Maximize2,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  CheckCheck,
  Filter,
} from "lucide-react";

export function VerificationsPage() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [activeTab, setActiveTab] = useState("PENDING"); // PENDING, VERIFIED, REJECTED, ALL
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeViewerDoc, setActiveViewerDoc] = useState(null);
  const [activeViewerWorker, setActiveViewerWorker] = useState("");
  const [reviewModalItem, setReviewModalItem] = useState(null);

  const { data: verifications = [], isLoading } = useQuery({
    queryKey: ["verifications", activeTab],
    queryFn: () =>
      workersService.getVerifications({
        status: activeTab === "ALL" ? undefined : activeTab,
      }),
  });

  const reviewMutation = useMutation({
    mutationFn: ({ workerId, decision, reason }) =>
      decision === "approve"
        ? workersService.verifyKyc(workerId, reason, user)
        : workersService.rejectKyc(workerId, reason, user),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["verifications"] });
      queryClient.invalidateQueries({ queryKey: ["workers"] });
      toast.success(
        vars.decision === "approve"
          ? "Technician KYC approved successfully"
          : "Technician KYC marked as rejected"
      );
    },
    onError: (err) => {
      toast.error(err.message || "Failed to submit verification review");
    },
  });

  const bulkApproveMutation = useMutation({
    mutationFn: (workerIds) =>
      workersService.bulkVerify(workerIds, "Batch administrative KYC approval", user),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["verifications"] });
      queryClient.invalidateQueries({ queryKey: ["workers"] });
      setSelectedIds([]);
      toast.success(`Batch approved ${data.length} worker KYC verifications`);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to execute bulk approval");
    },
  });

  const toggleSelect = (workerId) => {
    setSelectedIds((prev) =>
      prev.includes(workerId) ? prev.filter((id) => id !== workerId) : [...prev, workerId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === verifications.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(verifications.map((v) => v.worker_id));
    }
  };

  const handleOpenDoc = (doc, workerName) => {
    setActiveViewerDoc(doc);
    setActiveViewerWorker(workerName);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in-50 duration-200">
      <PageHeader
        title="Technician KYC Verification Queue"
        subtitle="Review national identity cards, address documents, and trade credentials before dispatch authorization."
        badge={
          <Badge variant="warning" size="sm">
            {verifications.length} In Queue
          </Badge>
        }
        action={
          selectedIds.length > 0 && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => bulkApproveMutation.mutate(selectedIds)}
              loading={bulkApproveMutation.isPending}
              leftIcon={<CheckCheck className="w-3.5 h-3.5" />}
            >
              Bulk Approve ({selectedIds.length})
            </Button>
          )
        }
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 select-none">
        <div className="inline-flex rounded-lg bg-slate-950 p-1 border border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab("PENDING")}
            className={`px-3 py-1.5 font-semibold rounded-md transition-all ${
              activeTab === "PENDING"
                ? "bg-brand-500 text-slate-950 font-bold shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Pending Review
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("VERIFIED")}
            className={`px-3 py-1.5 font-semibold rounded-md transition-all ${
              activeTab === "VERIFIED"
                ? "bg-brand-500 text-slate-950 font-bold shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Approved
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("REJECTED")}
            className={`px-3 py-1.5 font-semibold rounded-md transition-all ${
              activeTab === "REJECTED"
                ? "bg-brand-500 text-slate-950 font-bold shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Rejected
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ALL")}
            className={`px-3 py-1.5 font-semibold rounded-md transition-all ${
              activeTab === "ALL"
                ? "bg-brand-500 text-slate-950 font-bold shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            All Submissions
          </button>
        </div>

        {verifications.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Checkbox
              checked={selectedIds.length === verifications.length && verifications.length > 0}
              onChange={toggleSelectAll}
              id="select-all"
            />
            <label htmlFor="select-all" className="cursor-pointer select-none">
              Select all on page
            </label>
          </div>
        )}
      </div>

      {/* Queue List */}
      {isLoading ? (
        <TableSkeleton rows={5} cols={4} hasCheckbox={true} />
      ) : verifications.length === 0 ? (

        <div className="p-12 text-center text-slate-500 glass-card border-slate-800 space-y-2">
          <CheckCircle className="w-8 h-8 text-emerald-500/50 mx-auto mb-2" />
          <h4 className="font-bold text-white text-sm">Verification Queue Clear</h4>
          <p className="text-xs text-slate-400">
            No technician documents currently waiting in the "{activeTab}" state.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {verifications.map((item) => {
            const isSelected = selectedIds.includes(item.worker_id);

            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition-all duration-200 glass-card ${
                  isSelected
                    ? "border-brand-500/60 bg-brand-500/5"
                    : "border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                  {/* Left: Checkbox + Technician Info */}
                  <div className="flex items-start gap-3.5">
                    <div className="pt-1">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => toggleSelect(item.worker_id)}
                      />
                    </div>
                    <Avatar
                      name={item.worker_name}
                      src={item.avatar_url}
                      size="md"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-white text-sm">{item.worker_name}</h3>
                        <StatusChip status={item.status || "PENDING"} size="xs" />
                      </div>
                      <p className="text-xs text-slate-400 font-mono">
                        {formatPhoneNumber(item.phone)} • Trade:{" "}
                        <strong className="text-slate-300">
                          {item.skills?.slice(0, 2).join(", ") || "General"}
                        </strong>
                      </p>
                      <span className="text-[11px] text-slate-500 font-mono block">
                        Submitted on {formatDate(item.submitted_at)}
                      </span>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setReviewModalItem(item)}
                      leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
                    >
                      Audit & Verify
                    </Button>
                  </div>
                </div>

                {/* Document Thumbnails Grid */}
                <div className="mt-4 pt-4 border-t border-slate-850">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2.5">
                    Uploaded Document Artifacts (Click to inspect with zoom):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {item.documents.map((doc) => (
                      <div
                        key={doc.id}
                        onClick={() => handleOpenDoc(doc, item.worker_name)}
                        className="group p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-brand-500/60 transition-all cursor-pointer flex items-center gap-3 relative overflow-hidden shadow-sm"
                      >
                        <div className="w-14 h-14 rounded-lg bg-slate-900 border border-slate-750 overflow-hidden shrink-0 relative">
                          <img
                            src={doc.url}
                            alt={doc.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                          />
                          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Maximize2 className="w-4 h-4 text-white" />
                          </div>
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold text-white text-xs truncate group-hover:text-brand-400 transition-colors">
                            {doc.title}
                          </p>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            {doc.type}
                          </span>
                          <span className="text-[10px] text-brand-400/80 font-mono block truncate">
                            {doc.number}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fullscreen Document Viewer with Zoom */}
      <DocumentImageViewer
        isOpen={Boolean(activeViewerDoc)}
        onClose={() => setActiveViewerDoc(null)}
        documentData={activeViewerDoc}
        workerName={activeViewerWorker}
      />

      {/* Review Modal */}
      <VerificationReviewModal
        isOpen={Boolean(reviewModalItem)}
        onClose={() => setReviewModalItem(null)}
        verification={reviewModalItem}
        onConfirm={({ decision, reason }) =>
          reviewMutation.mutate({
            workerId: reviewModalItem?.worker_id,
            decision,
            reason,
          })
        }
        isSubmitting={reviewMutation.isPending}
      />
    </div>
  );
}

export default VerificationsPage;
