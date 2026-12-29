import React from "react";
import { formatCurrency } from "@/lib/formatters";
import {
  TrendingUp,
  Coins,
  CheckCircle2,
  AlertTriangle,
  Users,
  ShieldCheck,
} from "lucide-react";

export function ReportMetricsSummary({ stats }) {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
      {/* Total GMV */}
      <div className="glass-card p-4 border-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">
            Total GMV
          </span>
          <TrendingUp className="w-3.5 h-3.5 text-brand-400" />
        </div>
        <div className="mt-2">
          <p className="text-xl font-mono font-bold text-white tracking-tight">
            {formatCurrency(stats.totalGmv)}
          </p>
          <span className="text-[10px] text-slate-400">Total job order volume</span>
        </div>
      </div>

      {/* Platform Fee (15%) */}
      <div className="glass-card p-4 border-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-brand-400 uppercase font-semibold tracking-wider">
            Platform Take (15%)
          </span>
          <Coins className="w-3.5 h-3.5 text-brand-400" />
        </div>
        <div className="mt-2">
          <p className="text-xl font-mono font-bold text-brand-400 tracking-tight">
            {formatCurrency(stats.platformFees)}
          </p>
          <span className="text-[10px] text-slate-400">Net revenue captured</span>
        </div>
      </div>

      {/* Worker Net Payouts */}
      <div className="glass-card p-4 border-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-emerald-400 uppercase font-semibold tracking-wider">
            Worker Payouts
          </span>
          <Coins className="w-3.5 h-3.5 text-emerald-400" />
        </div>
        <div className="mt-2">
          <p className="text-xl font-mono font-bold text-emerald-300 tracking-tight">
            {formatCurrency(stats.workerPayouts)}
          </p>
          <span className="text-[10px] text-slate-400">85% disbursed to workers</span>
        </div>
      </div>

      {/* Jobs & Completion */}
      <div className="glass-card p-4 border-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-blue-400 uppercase font-semibold tracking-wider">
            Jobs Completed
          </span>
          <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
        </div>
        <div className="mt-2">
          <p className="text-xl font-mono font-bold text-white tracking-tight">
            {stats.completedJobsCount} <span className="text-xs font-normal text-slate-400">/ {stats.totalJobs}</span>
          </p>
          <span className="text-[10px] text-blue-400 font-bold">{stats.completionRate}% Completion</span>
        </div>
      </div>

      {/* Cancellations & Penalties */}
      <div className="glass-card p-4 border-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-rose-400 uppercase font-semibold tracking-wider">
            Cancellations
          </span>
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
        </div>
        <div className="mt-2">
          <p className="text-xl font-mono font-bold text-rose-300 tracking-tight">
            {stats.cancelledJobsCount} <span className="text-xs font-normal text-slate-400">({stats.cancellationRate}%)</span>
          </p>
          <span className="text-[10px] text-rose-400 font-medium font-mono">
            {formatCurrency(stats.totalPenalties)} Penalties
          </span>
        </div>
      </div>

      {/* Active Workforce & Escrow */}
      <div className="glass-card p-4 border-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-purple-400 uppercase font-semibold tracking-wider">
            Active Escrow
          </span>
          <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
        </div>
        <div className="mt-2">
          <p className="text-xl font-mono font-bold text-purple-300 tracking-tight">
            {formatCurrency(stats.escrowHeld)}
          </p>
          <span className="text-[10px] text-slate-400 font-medium">
            {stats.activeWorkersCount} Online Workers
          </span>
        </div>
      </div>
    </div>
  );
}

export default ReportMetricsSummary;
