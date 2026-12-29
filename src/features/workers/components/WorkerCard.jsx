import React from "react";
import { formatPhoneNumber, formatCurrency } from "@/lib/formatters";
import { StatusChip } from "@/components/data/StatusChip";
import { Star, Phone, MapPin, Wallet } from "lucide-react";

export function WorkerCard({ worker }) {
  if (!worker) return null;
  const isBlocked = worker.wallet?.is_blocked || worker.wallet?.balance <= -1000;

  return (
    <div className="glass-card p-6 border-slate-800 space-y-4">
      <div className="flex items-center gap-3 border-b border-slate-800/80 pb-3">
        <img
          src={worker.avatar_url}
          alt={worker.full_name}
          className="w-12 h-12 rounded-xl object-cover border border-slate-700"
        />
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white">{worker.full_name}</h3>
            {isBlocked && (
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-950 text-rose-300 border border-rose-800">
                BLOCKED
              </span>
            )}
          </div>
          <span className="text-[11px] text-slate-400 font-mono">{formatPhoneNumber(worker.phone)}</span>
        </div>
      </div>

      <div className="space-y-2 text-xs text-slate-300">
        <div className="flex items-center justify-between">
          <span className="text-slate-400">Rating:</span>
          <span className="flex items-center gap-1 font-bold text-brand-400">
            <Star className="w-3.5 h-3.5 fill-brand-400" />
            {worker.rating?.toFixed(2)} ({worker.total_reviews})
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-400">Wallet Balance:</span>
          <span className="font-mono font-bold text-white">{formatCurrency(worker.wallet?.balance)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-400">KYC Status:</span>
          <StatusChip status={worker.kyc_status} type="kyc" />
        </div>
      </div>
    </div>
  );
}
export default WorkerCard;
