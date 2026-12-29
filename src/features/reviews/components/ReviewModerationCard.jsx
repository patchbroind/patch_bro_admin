import React from "react";
import { Star } from "lucide-react";
import { formatDateTime } from "@/lib/formatters";

export function ReviewModerationCard({ review, onModerate }) {
  return (
    <div className="glass-card p-5 border-slate-800 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`w-3.5 h-3.5 ${i < review.rating ? "fill-brand-400 text-brand-400" : "text-slate-700"}`}
            />
          ))}
        </div>
        <span className="text-[10px] text-slate-500 font-mono">{formatDateTime(review.created_at)}</span>
      </div>

      <p className="text-xs text-slate-200 leading-relaxed">"{review.comment}"</p>

      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
        <span className="text-slate-400">By {review.employer_name} for {review.worker_name}</span>
        <div className="flex gap-2">
          {review.status !== "PUBLISHED" && (
            <button
              onClick={() => onModerate(review, "PUBLISHED")}
              className="text-xs text-emerald-400 hover:underline font-semibold"
            >
              Publish
            </button>
          )}
          {review.status !== "HIDDEN" && (
            <button
              onClick={() => onModerate(review, "HIDDEN")}
              className="text-xs text-rose-400 hover:underline font-semibold"
            >
              Hide
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
export default ReviewModerationCard;
