import React from "react";
import {
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  Clock,
  ArrowRight,
  Unlock,
  Eye,
  Info,
  Layers,
} from "lucide-react";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";

export function NegativeWatchlist({ data = [], isLoading, onViewLedger, onUnblock }) {
  if (isLoading) {
    return <div className="py-12 text-center text-xs text-slate-400">Loading negative overdraft watchlist...</div>;
  }

  if (!data || data.length === 0) {
    return (
      <div className="p-12 text-center rounded-2xl bg-slate-900/50 border border-slate-800 space-y-2">
        <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto" />
        <div className="text-sm font-bold text-white">No Technicians in Negative Overdraft</div>
        <p className="text-xs text-slate-400">
          All active technician wallets have healthy balances or have cleared cash settlement debits.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Notice Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-rose-950/40 border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white tracking-tight">
                Negative Balance Float Watchlist
              </span>
              <span className="px-2 py-0.2 rounded text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                THRESHOLD: -₹1,000
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Ranked by proximity to the -₹1,000 threshold. On cash jobs, 15% platform commission is debited from float.
            </p>
          </div>
        </div>

        <div className="text-xs font-mono text-slate-300 bg-black/40 px-3 py-1.5 rounded-lg border border-slate-800 self-end md:self-center">
          Monitoring: <strong className="text-rose-400">{data.length}</strong> overdrawn accounts
        </div>
      </div>

      {/* Watchlist Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {data.map((item) => {
          const balance = item.wallet.balance;
          const isBreached = balance <= -1000 || item.wallet.is_blocked;
          const absBalance = Math.abs(balance);
          const percentOfThreshold = Math.min(100, Math.round((absBalance / 1000) * 100));

          // Color coded progress bars based on risk
          let barColor = "bg-blue-500";
          let badgeText = "MONITORED FLOAT";
          let badgeClass = "bg-blue-500/15 text-blue-400 border-blue-500/30";

          if (isBreached) {
            barColor = "bg-rose-500";
            badgeText = "BREACHED & AUTO-BLOCKED";
            badgeClass = "bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse";
          } else if (percentOfThreshold >= 80) {
            barColor = "bg-rose-500";
            badgeText = "CRITICAL RISK (>80%)";
            badgeClass = "bg-rose-500/15 text-rose-300 border-rose-500/30";
          } else if (percentOfThreshold >= 50) {
            barColor = "bg-amber-500";
            badgeText = "ELEVATED RISK (>50%)";
            badgeClass = "bg-amber-500/15 text-amber-300 border-amber-500/30";
          }

          const headroom = 1000 - absBalance;

          return (
            <div
              key={item.worker_id}
              className={`p-4 rounded-xl border transition-all space-y-3.5 ${
                isBreached
                  ? "bg-slate-900/90 border-rose-500/40 shadow-lg shadow-rose-950/20"
                  : "bg-slate-900/80 border-slate-800 hover:border-slate-700"
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={item.worker_avatar}
                    name={item.worker_name}
                    size="md"
                    className="ring-1 ring-slate-700 font-bold"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <span>{item.worker_name}</span>
                    </h3>
                    <div className="text-xs text-slate-400 font-mono">{item.worker_phone}</div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Negative Float</span>
                  <span className="font-mono font-black text-base text-rose-400">
                    <CurrencyDisplay amount={balance} />
                  </span>
                </div>
              </div>

              {/* Proximity Progress Meter */}
              <div className="space-y-1.5 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px] font-medium flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                    Proximity to -₹1,000 Threshold:
                  </span>
                  <span className="font-mono font-bold text-white">{percentOfThreshold}%</span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${percentOfThreshold}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] pt-0.5">
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold border ${badgeClass}`}
                  >
                    {badgeText}
                  </span>
                  <span className="text-slate-400 font-mono text-[10px]">
                    {isBreached ? (
                      <strong className="text-rose-400">Overdrawn by ₹{absBalance - 1000}</strong>
                    ) : (
                      <>
                        Headroom: <strong className="text-amber-400">₹{headroom} remaining</strong>
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                <div className="text-[11px] text-slate-500 font-mono">
                  Wallet ID: <span className="text-slate-400">{item.wallet.id}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => onViewLedger?.(item)}
                    className="border-slate-700 hover:border-brand-500/50"
                    leftIcon={<Eye className="w-3 h-3" />}
                  >
                    Ledger
                  </Button>
                  {isBreached && (
                    <Button
                      variant="warning"
                      size="xs"
                      onClick={() => onUnblock?.(item)}
                      className="bg-amber-600/20 text-amber-300 hover:bg-amber-600/30 border border-amber-600/40"
                      leftIcon={<Unlock className="w-3 h-3" />}
                    >
                      Unblock
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default NegativeWatchlist;
