import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/stores/authStore";
import DataTable from "@/components/common/DataTable";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { formatDateTime } from "@/lib/formatters";
import { toast } from "sonner";
import { Star, ShieldAlert, CheckCircle, EyeOff, AlertTriangle } from "lucide-react";

export default function ReviewsModeration() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [selectedReview, setSelectedReview] = useState(null);
  const [targetStatus, setTargetStatus] = useState("HIDDEN");

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["reviews"],
    queryFn: () => marketplaceApi.getReviews(),
  });

  const moderateMutation = useMutation({
    mutationFn: ({ id, status, reason }) =>
      marketplaceApi.moderateReview(id, status, reason, user),
    onSuccess: () => {
      queryClient.invalidateQueries(["reviews"]);
      setSelectedReview(null);
      toast.success("Review moderation action recorded with audit trail!");
    },
    onError: (err) => toast.error(err.message || "Failed to moderate review"),
  });

  const columns = [
    {
      header: "Rating",
      accessor: "rating",
      sortable: true,
      render: (val) => (
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`w-3.5 h-3.5 ${
                i < val ? "fill-amber-400 text-amber-400" : "text-slate-700"
              }`}
            />
          ))}
        </div>
      ),
    },
    {
      header: "Customer Feedback",
      accessor: "comment",
      render: (val, row) => (
        <div className="max-w-md">
          <p className="text-slate-200 text-xs leading-relaxed">"{val}"</p>
          {row.flag_reason && (
            <span className="inline-block mt-1 text-[10px] font-semibold text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-900">
              Flagged: {row.flag_reason}
            </span>
          )}
        </div>
      ),
    },
    {
      header: "Worker",
      accessor: "worker_name",
      sortable: true,
      render: (val) => <span className="text-xs text-emerald-400 font-medium">{val}</span>,
    },
    {
      header: "Employer",
      accessor: "employer_name",
      sortable: true,
      render: (val) => <span className="text-xs text-white">{val}</span>,
    },
    {
      header: "Status",
      accessor: "status",
      sortable: true,
      render: (val) => (
        <span
          className={`px-2 py-0.5 rounded text-xs font-bold ${
            val === "PUBLISHED"
              ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
              : val === "FLAGGED"
              ? "bg-amber-950 text-amber-300 border border-amber-800"
              : "bg-slate-800 text-slate-400 border border-slate-700"
          }`}
        >
          {val}
        </span>
      ),
    },
    {
      header: "Date",
      accessor: "created_at",
      sortable: true,
      render: (val) => <span className="text-xs text-slate-400">{formatDateTime(val)}</span>,
    },
    {
      header: "Moderation",
      accessor: "id",
      skipExport: true,
      align: "center",
      render: (id, row) => (
        <div className="flex items-center justify-center gap-1.5">
          {row.status !== "PUBLISHED" && (
            <button
              onClick={() => {
                setSelectedReview(row);
                setTargetStatus("PUBLISHED");
              }}
              className="px-2 py-1 rounded bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 text-xs font-semibold"
              title="Publish review"
            >
              Publish
            </button>
          )}
          {row.status !== "HIDDEN" && (
            <button
              onClick={() => {
                setSelectedReview(row);
                setTargetStatus("HIDDEN");
              }}
              className="px-2 py-1 rounded bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 text-xs font-semibold"
              title="Hide review"
            >
              Hide
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          Reviews & Feedback Moderation
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Monitor customer ratings, investigate flagged feedback, and protect ratings integrity.
        </p>
      </div>

      <DataTable
        data={reviews}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search reviews by comment text or participant names..."
        searchKeys={["comment", "worker_name", "employer_name"]}
      />

      {selectedReview && (
        <ConfirmDialog
          isOpen={Boolean(selectedReview)}
          onClose={() => setSelectedReview(null)}
          onConfirm={(reason) =>
            moderateMutation.mutate({
              id: selectedReview.id,
              status: targetStatus,
              reason,
            })
          }
          title={`Moderate Review: Set to ${targetStatus}`}
          description={`Change visibility of review by ${selectedReview.employer_name} for ${selectedReview.worker_name} to ${targetStatus}.`}
          confirmText="Confirm & Write Audit"
          confirmVariant={targetStatus === "PUBLISHED" ? "primary" : "danger"}
          isLoading={moderateMutation.isPending}
        />
      )}
    </div>
  );
}
