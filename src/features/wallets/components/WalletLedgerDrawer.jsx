import React from "react";
import {
  Drawer,
  Badge,
  Button,
} from "@/components/ui";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import {
  Lock,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  ShieldCheck,
  Briefcase,
  AlertTriangle,
  RotateCcw,
  User,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { walletsService } from "@/services/walletsService";
import { formatDateTime } from "@/lib/formatters";

export function WalletLedgerDrawer({ isOpen, onClose, worker, onAdjust }) {
  const walletId = worker?.wallet?.id;

  const { data: ledger = [], isLoading } = useQuery({
    queryKey: ["wallet-ledger", walletId],
    queryFn: async () => {
      if (!walletId) return [];
      return await walletsService.getLedger(walletId);
    },
    enabled: Boolean(isOpen && walletId),
  });

  if (!worker) return null;

  const balance = worker.wallet?.balance || 0;
  const isNegative = balance < 0;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-brand-400" />
          <span>Double-Entry Wallet Ledger</span>
        </div>
      }
      size="lg"
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="text-[11px] text-slate-500 font-mono">
            Wallet Ref: {walletId}
          </div>
          <div className="flex items-center gap-2">
            {onAdjust && (
              <Button
                variant="outline"
                size="xs"
                onClick={() => onAdjust(worker)}
                className="border-slate-700 hover:border-brand-500/50"
              >
                Super Admin Adjust
              </Button>
            )}
            <Button variant="secondary" size="xs" onClick={onClose}>
              Close Ledger
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Worker Summary Card */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-500/20 text-brand-300 font-bold flex items-center justify-center text-sm border border-brand-500/30">
                {worker.worker_name?.[0] || "W"}
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{worker.worker_name}</h3>
                <div className="text-xs text-slate-400 font-mono">{worker.worker_phone}</div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Available Balance</span>
              <span
                className={`font-mono font-bold text-lg ${
                  isNegative ? "text-rose-400" : "text-emerald-400"
                }`}
              >
                <CurrencyDisplay amount={balance} />
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Held in Escrow:</span>
              <span className="font-mono text-amber-400 font-semibold">
                <CurrencyDisplay amount={worker.wallet?.held_balance || 0} />
              </span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Status:</span>
              <span
                className={`font-semibold ${
                  worker.wallet?.is_blocked
                    ? "text-rose-400"
                    : isNegative
                    ? "text-amber-400"
                    : "text-emerald-400"
                }`}
              >
                {worker.wallet?.is_blocked ? "BLOCKED (< -₹1,000)" : isNegative ? "Overdrawn Float" : "Healthy"}
              </span>
            </div>
          </div>
        </div>

        {/* Immutability Seal */}
        <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-800/40 text-xs flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="font-bold text-emerald-300 flex items-center gap-1.5">
              <span>Immutable Ledger Enforced</span>
              <span className="font-mono text-[9px] bg-emerald-900/60 px-1.5 py-0.2 rounded border border-emerald-700/60">
                trg_wallet_transactions_immutable
              </span>
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Every balance adjustment, platform fee debit, and job payout is permanently logged as a signed double-entry credit/debit transaction.
            </p>
          </div>
        </div>

        {/* Transactions Timeline */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 px-1">
            <span>Transaction History ({ledger.length})</span>
            <span className="text-[10px] text-slate-500 font-normal">Reverse chronological</span>
          </div>

          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading ledger records...</div>
          ) : ledger.length > 0 ? (
            <div className="space-y-2.5">
              {ledger.map((tx) => {
                const isCredit = tx.amount > 0;
                return (
                  <div
                    key={tx.id}
                    className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-6 h-6 rounded-md flex items-center justify-center ${
                            isCredit
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                          }`}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <span className="font-mono text-xs font-bold text-white uppercase">
                          {tx.type.replace(/_/g, " ")}
                        </span>
                        {tx.reference_id && (
                          <span className="text-[10px] font-mono text-brand-400 bg-brand-500/10 px-1.5 py-0.2 rounded border border-brand-500/20">
                            {tx.reference_id}
                          </span>
                        )}
                      </div>

                      <div
                        className={`font-mono font-bold text-sm ${
                          isCredit ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {isCredit ? "+" : ""}
                        <CurrencyDisplay amount={tx.amount} />
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 pl-8 leading-relaxed">{tx.description}</p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-800/60 pl-8 font-mono">
                      <span>
                        Balance: <strong className="text-slate-400"><CurrencyDisplay amount={tx.balance_before} /></strong> → <strong className="text-white"><CurrencyDisplay amount={tx.balance_after} /></strong>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDateTime(tx.created_at)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500">
              No transaction entries recorded for this wallet.
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
}

export default WalletLedgerDrawer;
