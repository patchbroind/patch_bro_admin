import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Info,
} from "lucide-react";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { DataTable } from "@/components/data/DataTable";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/formatters";

export function PaymentReconciliationView({ reconciliationData, isLoading }) {
  const [filterMode, setFilterMode] = useState("ALL"); // "ALL" | "DISCREPANCY" | "RECONCILED"
  const [searchQuery, setSearchQuery] = useState("");

  const {
    total_records = 0,
    reconciled_count = 0,
    discrepancy_count = 0,
    reconciliation_rate = 100,
    records = [],
  } = reconciliationData || {};

  const filteredRecords = useMemo(() => {
    let list = [...records];
    if (filterMode === "DISCREPANCY") {
      list = list.filter((r) => !r.is_reconciled);
    } else if (filterMode === "RECONCILED") {
      list = list.filter((r) => r.is_reconciled);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.payment_id.toLowerCase().includes(q) ||
          r.job_code.toLowerCase().includes(q) ||
          r.worker_name.toLowerCase().includes(q) ||
          r.employer_name.toLowerCase().includes(q) ||
          r.discrepancy_type?.toLowerCase().includes(q)
      );
    }

    return list;
  }, [records, filterMode, searchQuery]);

  const columns = [
    {
      key: "payment_id",
      header: "Payment & Job",
      sortable: true,
      render: (val, row) => (
        <div className="space-y-1">
          <span className="font-mono text-xs font-bold text-white">{val}</span>
          <div>
            <Link
              to={`/jobs/${row.job_code}`}
              className="font-mono text-xs text-brand-400 hover:text-brand-300 hover:underline flex items-center gap-1"
            >
              <span>{row.job_code}</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="text-[10px] text-slate-400 line-clamp-1">{row.job_title}</div>
        </div>
      ),
    },
    {
      key: "parties",
      header: "Transacting Parties",
      render: (_, row) => (
        <div className="text-xs space-y-1">
          <div className="text-slate-300">
            <span className="text-slate-500 text-[10px] uppercase">Cust: </span>
            <span className="font-medium text-white">{row.employer_name}</span>
          </div>
          <div className="text-slate-300">
            <span className="text-slate-500 text-[10px] uppercase">Tech: </span>
            <span className="font-medium text-emerald-300">{row.worker_name}</span>
          </div>
        </div>
      ),
    },
    {
      key: "method",
      header: "Method & Amount",
      sortable: true,
      render: (val, row) => (
        <div className="text-xs space-y-1">
          <div className="font-mono font-bold text-white">
            <CurrencyDisplay amount={row.job_amount} />
          </div>
          <span
            className={`inline-block px-1.5 py-0.2 rounded text-[10px] font-semibold ${
              val === "CASH"
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
            }`}
          >
            {val === "CASH" ? "Cash Settlement" : "Online Gateway"}
          </span>
        </div>
      ),
    },
    {
      key: "commission_comparison",
      header: "Platform Fee Ledger Check",
      render: (_, row) => {
        const hasDrift =
          row.discrepancy_type === "COMMISSION_DRIFT" ||
          Math.abs(row.platform_fee - row.expected_platform_fee) > 0.01;

        return (
          <div className="text-xs space-y-0.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400 text-[11px]">Billed 15%:</span>
              <span className="font-mono font-bold text-white">
                <CurrencyDisplay amount={row.expected_platform_fee} />
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400 text-[11px]">Ledger Recorded:</span>
              <span
                className={`font-mono ${
                  hasDrift ? "font-bold text-rose-400" : "text-slate-300"
                }`}
              >
                <CurrencyDisplay amount={row.platform_fee} />
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Reconciliation Status",
      sortable: true,
      render: (_, row) => {
        if (row.is_reconciled) {
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cleanly Reconciled</span>
            </span>
          );
        }

        return (
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              <span>Discrepancy Flagged</span>
            </span>
            <div className="text-[10px] text-amber-400 font-mono font-medium">
              [{row.discrepancy_type || "MISMATCH"}]
            </div>
          </div>
        );
      },
    },
    {
      key: "flag_reason",
      header: "Audit Diagnostics & Root Cause",
      render: (val, row) => {
        if (row.is_reconciled) {
          return (
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Double-entry ledger confirmed matching contract splits.</span>
            </div>
          );
        }

        return (
          <div className="text-xs bg-rose-950/30 border border-rose-900/50 p-2 rounded-lg space-y-1 max-w-sm">
            <div className="text-rose-300 font-medium text-[11px] leading-relaxed">
              {val || "Unmatched ledger transaction detected between payment gateway and worker wallet."}
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              Action: Review wallet ledger for technician {row.worker_name}
            </div>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border border-indigo-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white tracking-tight">
                Automated Double-Entry Reconciliation Engine
              </span>
              <span className="px-2 py-0.2 rounded text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                ACTIVE AUDIT
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Cross-verifying every gateway capture and cash settlement against immutable <code className="font-mono text-indigo-300">wallet_transactions</code> double-entry records.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-right self-end md:self-center">
          <div>
            <div className="text-[11px] text-slate-400 font-medium">Reconciliation Rate</div>
            <div className="text-xl font-black text-emerald-400 font-mono">{reconciliation_rate}%</div>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div>
            <div className="text-[11px] text-slate-400 font-medium">Open Flags</div>
            <div className={`text-xl font-black font-mono ${discrepancy_count > 0 ? "text-rose-400" : "text-slate-400"}`}>
              {discrepancy_count}
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Total Audited Records</div>
            <div className="text-2xl font-black text-white mt-1 font-mono">{total_records}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Payments & escrow ledger</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
            <FileCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Cleanly Reconciled</div>
            <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">{reconciled_count}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Zero variance verified</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Discrepancies Flagged</div>
            <div className="text-2xl font-black text-rose-400 mt-1 font-mono flex items-center gap-2">
              <span>{discrepancy_count}</span>
              {discrepancy_count > 0 && <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Requires audit resolution</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setFilterMode("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterMode === "ALL"
                ? "bg-brand-500 text-white shadow-md shadow-brand-500/25"
                : "bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
            }`}
          >
            All Transactions ({total_records})
          </button>
          <button
            onClick={() => setFilterMode("DISCREPANCY")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              filterMode === "DISCREPANCY"
                ? "bg-rose-600 text-white shadow-md shadow-rose-600/25"
                : "bg-slate-900 text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 border border-rose-900/40"
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            <span>Discrepancies Flagged ({discrepancy_count})</span>
          </button>
          <button
            onClick={() => setFilterMode("RECONCILED")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterMode === "RECONCILED"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
                : "bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
            }`}
          >
            Cleanly Reconciled ({reconciled_count})
          </button>
        </div>
      </div>

      {/* Reconciliation Table */}
      <DataTable
        columns={columns}
        data={filteredRecords}
        loading={isLoading}
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search reconciliation by payment ID, job code, worker or discrepancy type..."
        emptyState={{
          title: "No reconciliation records match filter",
          description: "All payments in this view match their immutable double-entry ledger entries.",
        }}
      />
    </div>
  );
}

export default PaymentReconciliationView;
