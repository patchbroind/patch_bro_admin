import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Star, BarChart3, Eye, EyeOff, Trash2, Flag, MessageSquare, AlertTriangle } from "lucide-react";
import { reviewsService } from "@/services/reviewsService";
import { useAuthStore } from "@/store";
import { formatDateTime } from "@/lib/formatters";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

const RATING_FILTERS = [null, 1, 2, 3, 4, 5];
const STATUS_FILTERS = [
  { key: "ALL", label: "All Reviews" },
  { key: "PUBLISHED", label: "Published" },
  { key: "FLAGGED", label: "Flagged" },
  { key: "HIDDEN", label: "Hidden" },
];

const STATUS_COLORS = {
  PUBLISHED: "bg-emerald-950 text-emerald-300 border-emerald-800",
  FLAGGED: "bg-amber-950 text-amber-300 border-amber-800",
  HIDDEN: "bg-slate-800 text-slate-400 border-slate-700",
};

export function ReviewsPage() {
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["reviews"],
    queryFn: () => reviewsService.getAll(),
  });
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [ratingFilter, setRatingFilter] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [targetReview, setTargetReview] = useState(null);
  const [targetAction, setTargetAction] = useState(null); // "hide" | "unhide" | "delete"
  const [distWorker, setDistWorker] = useState(null);
  const [distData, setDistData] = useState(null);
  const [loadingDist, setLoadingDist] = useState(false);
  const [moderating, setModerating] = useState(false);

  // Filtered reviews
  const filtered = reviews.filter((r) => {
    if (ratingFilter && r.rating !== ratingFilter) return false;
    if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
    return true;
  });

  const openDistribution = async (workerId, workerName) => {
    setLoadingDist(true);
    setDistWorker(workerName);
    try {
      const data = await reviewsService.getWorkerDistribution(workerId);
      setDistData(data);
    } catch (e) {
      toast.error("Failed to load distribution");
    } finally {
      setLoadingDist(false);
    }
  };

  const handleModerate = async (reason) => {
    setModerating(true);
    try {
      if (targetAction === "delete") {
        await reviewsService.delete(targetReview.id, reason, user);
        toast.success("Review permanently deleted and compliance reason logged.");
      } else {
        const newStatus = targetAction === "hide" ? "HIDDEN" : "PUBLISHED";
        await reviewsService.moderate(targetReview.id, newStatus, reason, user);
        toast.success(`Review visibility set to ${newStatus}.`);
      }
      queryClient.invalidateQueries(["reviews"]);
      setTargetReview(null);
      setTargetAction(null);
    } catch (e) {
      toast.error(e.message || "Action failed");
    } finally {
      setModerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Reviews & Ratings Moderation</h2>
        <p className="text-xs text-slate-400 mt-1">
          Monitor reported content, hide abusive comments, and maintain review integrity.
        </p>
      </div>

      {/* Rating Stats Bar */}
      <div className="grid grid-cols-5 gap-3">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = reviews.filter((r) => r.rating === star).length;
          const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
          return (
            <button
              key={star}
              onClick={() => setRatingFilter(ratingFilter === star ? null : star)}
              className={`rounded-xl border p-3 text-center transition-all ${
                ratingFilter === star
                  ? "border-amber-600 bg-amber-950/40"
                  : "border-slate-800 bg-slate-900/60 hover:border-slate-600"
              }`}
            >
              <div className="flex justify-center gap-0.5 mb-1">
                {Array.from({ length: star }).map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-xl font-bold text-white">{count}</p>
              <p className="text-[10px] text-slate-500">{pct}%</p>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        {STATUS_FILTERS.map((f) => {
          const count = f.key === "ALL" ? reviews.length : reviews.filter((r) => r.status === f.key).length;
          return (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                statusFilter === f.key
                  ? "bg-brand-500/20 border-brand-600 text-brand-300"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600"
              }`}
            >
              {f.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Review Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-slate-900/60 border border-slate-800 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center text-slate-500">
          <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No reviews match your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onHide={() => { setTargetReview(review); setTargetAction("hide"); }}
              onUnhide={() => { setTargetReview(review); setTargetAction("unhide"); }}
              onDelete={() => { setTargetReview(review); setTargetAction("delete"); }}
              onDistribution={() => openDistribution(review.worker_id, review.worker_name)}
            />
          ))}
        </div>
      )}

      {/* Worker Rating Distribution Modal */}
      <Modal
        isOpen={Boolean(distData)}
        onClose={() => { setDistData(null); setDistWorker(null); }}
        title={`Rating Distribution — ${distWorker || ""}`}
        size="md"
      >
        {distData && <RatingDistributionBody data={distData} />}
      </Modal>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(targetReview && targetAction)}
        onClose={() => { setTargetReview(null); setTargetAction(null); }}
        onConfirm={handleModerate}
        title={
          targetAction === "delete"
            ? "Permanently Delete Review"
            : targetAction === "hide"
            ? "Hide Review"
            : "Restore Review Visibility"
        }
        description={
          targetAction === "delete"
            ? `This will permanently remove the review from ${targetReview?.worker_name}'s profile. This action requires a mandatory compliance reason and cannot be undone.`
            : targetAction === "hide"
            ? `The review will be hidden from public view. An audit reason is required.`
            : `The review will be restored to public visibility.`
        }
        confirmText={
          targetAction === "delete" ? "Delete Permanently" : targetAction === "hide" ? "Hide Review" : "Restore"
        }
        confirmVariant={targetAction === "delete" ? "danger" : targetAction === "hide" ? "warning" : "primary"}
        isLoading={moderating}
      />
    </div>
  );
}

function ReviewCard({ review, onHide, onUnhide, onDelete, onDistribution }) {
  return (
    <div className={`bg-slate-900/60 rounded-xl border overflow-hidden ${
      review.is_reported ? "border-amber-800/60" : "border-slate-800"
    }`}>
      {/* Report banner */}
      {review.is_reported && (
        <div className="px-4 py-2 bg-amber-950/40 border-b border-amber-900/50 flex items-center gap-2 text-xs text-amber-300">
          <Flag className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{review.report_reason}</span>
        </div>
      )}

      <div className="p-4 space-y-3">
        {/* Meta */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-500 font-mono">{review.job_code}</p>
            <button
              onClick={onDistribution}
              className="text-sm font-bold text-emerald-400 hover:underline"
            >
              {review.worker_name}
            </button>
            <p className="text-[10px] text-slate-600 mt-0.5">{review.employer_name}</p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${i < review.rating ? "fill-amber-400 text-amber-400" : "text-slate-700"}`}
                />
              ))}
            </div>
            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${STATUS_COLORS[review.status] || STATUS_COLORS.HIDDEN}`}>
              {review.status}
            </span>
          </div>
        </div>

        {/* Comment */}
        <p className="text-sm text-slate-300 leading-relaxed">"{review.comment}"</p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-1 border-t border-slate-800/50">
          <span className="text-[10px] text-slate-600">{formatDateTime(review.created_at)}</span>
          <div className="flex items-center gap-1">
            <ActionButton
              onClick={onDistribution}
              title="View worker rating distribution"
              icon={<BarChart3 className="w-3.5 h-3.5" />}
              color="sky"
            />
            {review.status === "HIDDEN" ? (
              <ActionButton onClick={onUnhide} title="Restore review" icon={<Eye className="w-3.5 h-3.5" />} color="emerald" />
            ) : (
              <ActionButton onClick={onHide} title="Hide review" icon={<EyeOff className="w-3.5 h-3.5" />} color="amber" />
            )}
            <ActionButton onClick={onDelete} title="Delete review" icon={<Trash2 className="w-3.5 h-3.5" />} color="rose" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionButton({ onClick, title, icon, color }) {
  const colorMap = {
    sky: "text-sky-400 hover:bg-sky-950/50 border-sky-900/50",
    emerald: "text-emerald-400 hover:bg-emerald-950/50 border-emerald-900/50",
    amber: "text-amber-400 hover:bg-amber-950/50 border-amber-900/50",
    rose: "text-rose-400 hover:bg-rose-950/50 border-rose-900/50",
  };
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded-lg border border-transparent hover:border-current transition-all ${colorMap[color]}`}
    >
      {icon}
    </button>
  );
}

function RatingDistributionBody({ data }) {
  const { distribution, total, average } = data;
  const max = Math.max(...Object.values(distribution), 1);

  return (
    <div className="space-y-4 py-2">
      <div className="flex items-center gap-6">
        <div className="text-center">
          <p className="text-5xl font-bold text-white">{average}</p>
          <div className="flex justify-center gap-0.5 mt-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${i < Math.round(average) ? "fill-amber-400 text-amber-400" : "text-slate-700"}`}
              />
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-1">{total} reviews</p>
        </div>
        <div className="flex-1 space-y-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = distribution[star] || 0;
            const pct = Math.round((count / max) * 100);
            return (
              <div key={star} className="flex items-center gap-2 text-xs">
                <div className="flex gap-0.5 w-16 justify-end">
                  {Array.from({ length: star }).map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-slate-400 w-8 text-right">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ReviewsPage;
