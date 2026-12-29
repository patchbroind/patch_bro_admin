import React from "react";
import { formatCurrency, formatDateTime } from "@/lib/formatters";

export function ReportPrintView({ summary, rows = [], filters, dateLabel }) {
  if (!summary) return null;

  return (
    <div className="hidden print:block p-8 bg-white text-slate-900 min-h-screen text-xs">
      {/* Print Header */}
      <div className="border-b-2 border-slate-900 pb-4 mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
            PATCHBRO MARKETPLACE REPORT
          </h1>
          <p className="text-xs text-slate-600 font-mono mt-0.5">
            Operational Accounting & Business Intelligence Briefing
          </p>
        </div>
        <div className="text-right">
          <p className="font-bold text-xs">Generated: {formatDateTime(new Date().toISOString())}</p>
          <p className="text-slate-500 text-[11px] font-mono">Period: {dateLabel}</p>
          <p className="text-slate-500 text-[11px] font-mono">Grouping: {filters.groupBy}</p>
        </div>
      </div>

      {/* Summary KPI Matrix */}
      <div className="grid grid-cols-4 gap-4 mb-6 border border-slate-300 p-4 rounded-lg bg-slate-50">
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-bold">Total Gross GMV</span>
          <p className="text-lg font-bold font-mono text-slate-900 mt-1">
            {formatCurrency(summary.totalGmv)}
          </p>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-bold">Platform Fee (15%)</span>
          <p className="text-lg font-bold font-mono text-slate-900 mt-1">
            {formatCurrency(summary.platformFees)}
          </p>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-bold">Worker Net Payouts</span>
          <p className="text-lg font-bold font-mono text-slate-900 mt-1">
            {formatCurrency(summary.workerPayouts)}
          </p>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-bold">Total Jobs & Completion</span>
          <p className="text-lg font-bold font-mono text-slate-900 mt-1">
            {summary.completedJobsCount} / {summary.totalJobs} ({summary.completionRate}%)
          </p>
        </div>
      </div>

      {/* Breakdown Data Table */}
      <div className="mb-6">
        <h2 className="text-sm font-bold uppercase tracking-wider mb-2 border-b border-slate-300 pb-1">
          Granular Financial & Operational Breakdown
        </h2>
        <table className="w-full text-left border-collapse border border-slate-300 text-[11px]">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-300">
              <th className="p-2 border-r border-slate-300">Dimension / Period</th>
              <th className="p-2 border-r border-slate-300 text-center">Posted</th>
              <th className="p-2 border-r border-slate-300 text-center">Completed</th>
              <th className="p-2 border-r border-slate-300 text-center">Cancelled</th>
              <th className="p-2 border-r border-slate-300 text-right">GMV (₹)</th>
              <th className="p-2 border-r border-slate-300 text-right">Fee (15%)</th>
              <th className="p-2 border-r border-slate-300 text-right">Net Payout</th>
              <th className="p-2 text-center">Completion %</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={idx} className="border-b border-slate-200">
                <td className="p-2 font-semibold border-r border-slate-200">{row.dimension}</td>
                <td className="p-2 text-center border-r border-slate-200">{row.jobsPosted}</td>
                <td className="p-2 text-center border-r border-slate-200">{row.completed}</td>
                <td className="p-2 text-center border-r border-slate-200">{row.cancelled}</td>
                <td className="p-2 text-right font-mono border-r border-slate-200">
                  {formatCurrency(row.gmv)}
                </td>
                <td className="p-2 text-right font-mono border-r border-slate-200">
                  {formatCurrency(row.platformFee)}
                </td>
                <td className="p-2 text-right font-mono border-r border-slate-200">
                  {formatCurrency(row.netPayout)}
                </td>
                <td className="p-2 text-center font-semibold">{row.completionRate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-300 pt-3 text-[10px] text-slate-500 flex justify-between">
        <span>Confidential • Internal Patchbro Operations Audit Document</span>
        <span>Verified by Automated Marketplace Ledger</span>
      </div>
    </div>
  );
}

export default ReportPrintView;
