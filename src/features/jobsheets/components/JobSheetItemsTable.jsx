import React from "react";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { Lock, PlusCircle, ShieldCheck, CheckCircle2, Clock, Layers } from "lucide-react";
import { formatDateTime } from "@/lib/formatters";

export function JobSheetItemsTable({
  baseItems = [],
  additionalItems = [],
  baseSubtotal = 0,
  additionalSubtotal = 0,
  grossTotal = 0,
  platformFeePercent = 15,
  platformFeeAmount = 0,
  workerNetPayout = 0,
  otpCode,
  otpVerifiedAt,
}) {
  return (
    <div className="space-y-6">
      {/* 1. Base Tasks Confirmed at Arrival (LOCKED & IMMUTABLE) */}
      <div className="rounded-xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 bg-slate-950/60 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <span>Base Line Items (Agreed at Arrival)</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  LOCKED
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Fixed on-site scope agreed between client and technician upon job start.
              </p>
            </div>
          </div>

          {otpVerifiedAt && (
            <div className="text-right text-[11px]">
              <div className="text-slate-400 flex items-center gap-1 sm:justify-end">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Verified via OTP: <strong className="font-mono text-emerald-300">••••</strong></span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                {formatDateTime(otpVerifiedAt)}
              </div>
            </div>
          )}
        </div>

        {/* Table of Base Items */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800/80 bg-slate-950/30">
                <th className="py-2.5 px-4 font-semibold">Item & Scope Description</th>
                <th className="py-2.5 px-4 font-semibold text-center w-20">Qty</th>
                <th className="py-2.5 px-4 font-semibold text-right w-28">Unit Rate</th>
                <th className="py-2.5 px-4 font-semibold text-right w-28">Total</th>
                <th className="py-2.5 px-4 font-semibold text-center w-28">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {baseItems && baseItems.length > 0 ? (
                baseItems.map((item, idx) => (
                  <tr key={item.id || idx} className="hover:bg-slate-800/20 transition-colors">
                    <td className="py-3 px-4 text-slate-200 font-medium">
                      <div className="flex items-start gap-2">
                        <span className="font-mono text-[10px] text-slate-500 mt-0.5">#{idx + 1}</span>
                        <div>
                          <div>{item.description}</div>
                          {item.code && (
                            <span className="inline-block font-mono text-[10px] text-brand-400/90 mt-0.5">
                              [{item.code}]
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center text-slate-300 font-mono">{item.qty || 1}</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-400">
                      <CurrencyDisplay amount={item.unit_price} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-white">
                      <CurrencyDisplay amount={item.total} />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-800/50">
                        <Lock className="w-2.5 h-2.5" />
                        Sealed
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-slate-500">
                    No base items recorded
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="bg-slate-950/40 border-t border-slate-800 font-semibold text-slate-300">
                <td colSpan={3} className="py-2.5 px-4 text-right text-slate-400">
                  Base Tasks Subtotal:
                </td>
                <td className="py-2.5 px-4 text-right font-mono text-white">
                  <CurrencyDisplay amount={baseSubtotal} />
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* 2. Additional Work Appended On-Site (APPEND-ONLY) */}
      <div className="rounded-xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 bg-slate-950/60 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <PlusCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <span>Additional Tasks Appended On-Site</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                  <Layers className="w-3 h-3" />
                  APPEND-ONLY
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Scope expansion identified during execution; approved by employer on-site.
              </p>
            </div>
          </div>

          <div className="text-[11px] text-amber-400/90 bg-amber-950/40 border border-amber-800/40 px-2 py-1 rounded-md">
            Sequential Addendum
          </div>
        </div>

        {additionalItems && additionalItems.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800/80 bg-slate-950/30">
                  <th className="py-2.5 px-4 font-semibold">Item & Scope Description</th>
                  <th className="py-2.5 px-4 font-semibold text-center w-20">Qty</th>
                  <th className="py-2.5 px-4 font-semibold text-right w-28">Unit Rate</th>
                  <th className="py-2.5 px-4 font-semibold text-right w-28">Total</th>
                  <th className="py-2.5 px-4 font-semibold text-center w-36">Customer Approval</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {additionalItems.map((item, idx) => (
                  <tr key={item.id || idx} className="hover:bg-slate-800/20 transition-colors">
                    <td className="py-3 px-4 text-slate-200 font-medium">
                      <div className="flex items-start gap-2">
                        <span className="font-mono text-[10px] text-amber-500 mt-0.5">+A{idx + 1}</span>
                        <div>
                          <div>{item.description}</div>
                          {item.added_at && (
                            <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5 font-mono">
                              <Clock className="w-2.5 h-2.5" /> Added: {formatDateTime(item.added_at)}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center text-slate-300 font-mono">{item.qty || 1}</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-400">
                      <CurrencyDisplay amount={item.unit_price} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-amber-300">
                      <CurrencyDisplay amount={item.total} />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-800/50">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        Approved in App
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-950/40 border-t border-slate-800 font-semibold text-slate-300">
                  <td colSpan={3} className="py-2.5 px-4 text-right text-slate-400">
                    Additional Scope Subtotal:
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-amber-300">
                    <CurrencyDisplay amount={additionalSubtotal} />
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <div className="p-6 text-center text-slate-500 text-xs">
            No additional work items requested. Job scope was completed strictly within initial base assessment.
          </div>
        )}
      </div>

      {/* 3. Reconciliation Statement Card */}
      <div className="p-5 rounded-xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-400" />
            <span>Financial Reconciliation Statement</span>
          </h4>
          <span className="text-[11px] text-slate-400 font-mono">
            Platform Take-Rate: <strong className="text-brand-400">{platformFeePercent}%</strong>
          </span>
        </div>

        <div className="space-y-2.5 text-xs max-w-md ml-auto">
          <div className="flex justify-between text-slate-400">
            <span>Base Confirmed Tasks:</span>
            <span className="font-mono text-slate-200">
              <CurrencyDisplay amount={baseSubtotal} />
            </span>
          </div>

          <div className="flex justify-between text-slate-400">
            <span>Additional Work Surcharge:</span>
            <span className="font-mono text-amber-400">
              <CurrencyDisplay amount={additionalSubtotal} />
            </span>
          </div>

          <div className="flex justify-between text-white font-bold text-sm pt-2 border-t border-slate-800">
            <span>Gross Job Sheet Total:</span>
            <span className="font-mono text-brand-300 text-base">
              <CurrencyDisplay amount={grossTotal} />
            </span>
          </div>

          <div className="flex justify-between text-slate-400 pt-1">
            <span>Platform Commission ({platformFeePercent}%):</span>
            <span className="font-mono text-rose-400">
              - <CurrencyDisplay amount={platformFeeAmount} />
            </span>
          </div>

          <div className="flex justify-between text-emerald-400 font-black text-sm pt-2 border-t border-slate-800/80">
            <span className="flex items-center gap-1.5">
              <span>Technician Net Payout:</span>
              <span className="text-[10px] font-normal text-slate-500 font-sans">(Escrow Release)</span>
            </span>
            <span className="font-mono text-base">
              <CurrencyDisplay amount={workerNetPayout} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default JobSheetItemsTable;
