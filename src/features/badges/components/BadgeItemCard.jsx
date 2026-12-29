import React from "react";
import { Award, Users } from "lucide-react";

export function BadgeItemCard({ badge }) {
  return (
    <div className="glass-card p-5 border-slate-800 space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-400">
          <Award className="w-4 h-4" />
        </div>
        <h4 className="text-sm font-bold text-white">{badge.name}</h4>
      </div>
      <p className="text-xs text-slate-400 leading-relaxed">{badge.criteria}</p>
      <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1 text-xs text-slate-500">
        <Users className="w-3.5 h-3.5" />
        <span>{badge.active_holders} technicians holding</span>
      </div>
    </div>
  );
}
export default BadgeItemCard;
