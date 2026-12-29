import React from "react";
import { Link } from "react-router-dom";
import { Star, Award, ArrowRight, ShieldCheck, UserX, CheckCircle } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/utils/cn";

export function WorkerLeaderboardTable({ data = [], loading = false, className }) {
  return (
    <div className={cn("rounded-xl border border-slate-800 bg-slate-900/90 shadow-xl overflow-hidden flex flex-col justify-between", className)}>
      {/* Header */}
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white tracking-tight">
            Top Technician Leaderboard
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Ranked by customer satisfaction ratings, completed service volume, and reliability
          </p>
        </div>
        <Link
          to="/workers"
          className="text-xs text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1 transition-colors"
        >
          <span>View Worker Directory</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Table Canvas */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800/80 text-[10px]">
              <th className="py-3 px-4 w-12 text-center">Rank</th>
              <th className="py-3 px-4">Technician</th>
              <th className="py-3 px-4">Primary Trade</th>
              <th className="py-3 px-4 text-center">Rating</th>
              <th className="py-3 px-4 text-center">Jobs Done</th>
              <th className="py-3 px-4 text-right">Lifetime Earned</th>
              <th className="py-3 px-4 text-center">Badges</th>
              <th className="py-3 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {data.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-8 text-slate-500">
                  No worker performance records found for current timeframe.
                </td>
              </tr>
            ) : (
              data.map((worker, index) => {
                const rank = index + 1;
                const isTop3 = rank <= 3;
                const rankColor =
                  rank === 1
                    ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
                    : rank === 2
                    ? "text-slate-300 bg-slate-400/10 border-slate-400/30"
                    : rank === 3
                    ? "text-amber-600 bg-amber-700/10 border-amber-700/30"
                    : "text-slate-500 bg-slate-800/40 border-slate-700/50";

                return (
                  <tr
                    key={worker.worker_id || index}
                    className="hover:bg-slate-850/50 transition-colors group"
                  >
                    {/* Rank Badge */}
                    <td className="py-3 px-4 text-center">
                      <span
                        className={cn(
                          "w-6 h-6 rounded-full inline-flex items-center justify-center font-bold font-mono text-xs border",
                          rankColor
                        )}
                      >
                        {rank}
                      </span>
                    </td>

                    {/* Worker Identity */}
                    <td className="py-3 px-4">
                      <Link
                        to={`/workers/${worker.worker_id}`}
                        className="flex items-center gap-3 group-hover:text-brand-300 transition-colors"
                      >
                        <Avatar
                          src={worker.avatar_url}
                          name={worker.full_name}
                          size="sm"
                          status={worker.is_available ? "online" : "offline"}
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-white truncate group-hover:underline">
                            {worker.full_name}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">
                            {worker.city || "Mumbai"} • {worker.phone}
                          </p>
                        </div>
                      </Link>
                    </td>

                    {/* Skill Trade */}
                    <td className="py-3 px-4">
                      <span className="text-slate-300 font-medium text-[11px] truncate block max-w-[140px]">
                        {worker.skills_list || "General Handyman"}
                      </span>
                    </td>

                    {/* Rating */}
                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-300 font-bold font-mono text-[11px]">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{parseFloat(worker.rating_avg || 4.8).toFixed(1)}</span>
                      </div>
                    </td>

                    {/* Jobs Count */}
                    <td className="py-3 px-4 text-center">
                      <span className="font-bold text-white font-mono text-xs">
                        {worker.jobs_completed_count || 0}
                      </span>
                    </td>

                    {/* Lifetime Earnings */}
                    <td className="py-3 px-4 text-right">
                      <span className="font-bold text-brand-400 font-mono text-xs">
                        {formatCurrency(worker.lifetime_earned || 0)}
                      </span>
                    </td>

                    {/* Badges */}
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-300">
                        <Award className="w-3.5 h-3.5 text-amber-400" />
                        <span className="font-mono font-semibold">
                          {worker.badges_awarded_count || 0}
                        </span>
                      </span>
                    </td>

                    {/* Status Pill */}
                    <td className="py-3 px-4 text-center">
                      {worker.is_blocked ? (
                        <Badge variant="danger" size="xs">
                          Suspended
                        </Badge>
                      ) : worker.verification_status === "verified" ? (
                        <Badge variant="success" size="xs">
                          Verified
                        </Badge>
                      ) : (
                        <Badge variant="warning" size="xs">
                          Pending
                        </Badge>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40 text-[11px] text-slate-400 flex items-center justify-between px-5">
        <span>Displaying top {data.length} certified skilled trade workers</span>
        <span className="font-medium text-slate-300">Updated from v_worker_leaderboard</span>
      </div>
    </div>
  );
}

export default WorkerLeaderboardTable;
