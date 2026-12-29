import React from "react";
import { Zap, Award } from "lucide-react";

export function MatchingEngineView({ matchingResult }) {
  if (!matchingResult) return null;

  return (
    <div className="glass-card p-5 border-slate-800 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-brand-400" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Matching Engine Top 5</h4>
        </div>
        <span className="text-[10px] text-slate-400 font-mono">
          {matchingResult.candidates_found || 0} Evaluated
        </span>
      </div>

      <p className="text-[11px] text-slate-400">
        Filtered by trade category and distance, ranked by rating and proximity.
      </p>

      <div className="space-y-2">
        {matchingResult.dispatched_top_5?.map((c) => (
          <div
            key={c.worker_id}
            className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
              c.accepted ? "bg-emerald-950/30 border-emerald-800/80 text-emerald-300" : "bg-slate-950 border-slate-800 text-slate-300"
            }`}
          >
            <div>
              <div className="flex items-center gap-1.5 font-semibold">
                <span className="font-mono text-slate-500">#{c.rank}</span>
                <span>{c.name}</span>
                {c.accepted && (
                  <span className="text-[9px] font-bold px-1 rounded bg-emerald-500/20 text-emerald-400">
                    ACCEPTED
                  </span>
                )}
              </div>
              <span className="text-[10px] text-slate-500">
                {c.distance_km} km away • Score: {c.score}%
              </span>
            </div>
            <Award className={`w-4 h-4 ${c.rank === 1 ? "text-brand-400" : "text-slate-600"}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
export default MatchingEngineView;
