import React from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Clock,
  User,
  FileText,
  AlertTriangle,
  History,
} from "lucide-react";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { formatDateTime } from "@/lib/formatters";

export function WalletBlockHistory({ history = [], isLoading }) {
  if (isLoading) {
    return <div className="py-12 text-center text-xs text-slate-400">Loading wallet block history...</div>;
  }

  if (!history || history.length === 0) {
    return (
      <div className="p-12 text-center rounded-2xl bg-slate-900/50 border border-slate-800 space-y-2">
        <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto" />
        <div className="text-sm font-bold text-white">No Wallet Suspensions on Record</div>
        <p className="text-xs text-slate-400">
          No automated threshold breach or manual wallet block events have occurred.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div>
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <History className="w-4 h-4 text-brand-400" />
            <span>Overdraft Suspension & Restoration History</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit trail of system auto-blocks at -₹1,000 threshold and administrative unblock overrides.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/80">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="text-slate-400 border-b border-slate-800 bg-slate-950/40">
              <th className="py-3 px-4 font-semibold">Technician</th>
              <th className="py-3 px-4 font-semibold">Blocked At</th>
              <th className="py-3 px-4 font-semibold text-right">Balance at Breach</th>
              <th className="py-3 px-4 font-semibold">Trigger Reason</th>
              <th className="py-3 px-4 font-semibold text-center">Status</th>
              <th className="py-3 px-4 font-semibold">Unblock Restoration & Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {history.map((record) => (
              <tr key={record.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="py-3 px-4">
                  <div className="font-semibold text-white">{record.worker_name}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{record.worker_phone}</div>
                </td>
                <td className="py-3 px-4 text-slate-300 font-mono text-[11px]">
                  {formatDateTime(record.blocked_at)}
                </td>
                <td className="py-3 px-4 text-right font-mono font-bold text-rose-400">
                  <CurrencyDisplay amount={record.current_balance} />
                </td>
                <td className="py-3 px-4 text-slate-300 max-w-xs text-[11px] leading-relaxed">
                  {record.block_reason}
                </td>
                <td className="py-3 px-4 text-center">
                  {record.is_active ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-950/80 text-rose-300 border border-rose-800/60">
                      <ShieldAlert className="w-3 h-3" /> Active Block
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800/60">
                      <ShieldCheck className="w-3 h-3" /> Restored
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-[11px] text-slate-400">
                  {!record.is_active && record.unblocked_at ? (
                    <div className="space-y-1">
                      <div className="text-slate-300 flex items-center gap-1">
                        <User className="w-3 h-3 text-brand-400" />
                        <span className="font-medium">{record.unblocked_by}</span>
                        <span className="text-slate-500 font-mono text-[10px]">
                          ({formatDateTime(record.unblocked_at)})
                        </span>
                      </div>
                      {record.justification && (
                        <div className="text-[10px] text-slate-400 italic bg-slate-950/60 p-1.5 rounded border border-slate-800">
                          "{record.justification}"
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-600 font-mono">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default WalletBlockHistory;
