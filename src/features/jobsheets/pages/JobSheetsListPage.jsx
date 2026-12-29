import React, { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FileText,
  Lock,
  Eye,
  PlusCircle,
  ShieldCheck,
  Camera,
  Layers,
  ChevronRight,
  Sparkles,
  Banknote,
  CheckCircle2,
} from "lucide-react";
import { DataTable } from "@/components/data/DataTable";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useJobSheets } from "../hooks/useJobSheet";
import { formatDateTime } from "@/lib/formatters";

export function JobSheetsListPage() {
  const navigate = useNavigate();
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const filters = useMemo(
    () => ({
      status: selectedStatus,
      search: searchQuery,
    }),
    [selectedStatus, searchQuery]
  );

  const { data: jobSheets = [], isLoading } = useJobSheets(filters);

  // Computed metrics
  const metrics = useMemo(() => {
    const total = jobSheets.length;
    const confirmed = jobSheets.filter((js) => js.status === "CONFIRMED").length;
    const withAdditions = jobSheets.filter((js) => (js.additional_items?.length || 0) > 0).length;
    const grossVolume = jobSheets.reduce((acc, curr) => acc + (curr.gross_total || 0), 0);
    const workerVolume = jobSheets.reduce((acc, curr) => acc + (curr.worker_net_payout || 0), 0);

    return { total, confirmed, withAdditions, grossVolume, workerVolume };
  }, [jobSheets]);

  const columns = [
    {
      key: "job_code",
      header: "Job Sheet & Code",
      sortable: true,
      render: (val, row) => (
        <div className="space-y-1">
          <Link
            to={`/jobsheets/${row.job_id || row.id}`}
            className="font-mono font-bold text-sm text-brand-400 hover:text-brand-300 hover:underline flex items-center gap-1 group"
          >
            <span>{val}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
          <div className="text-[10px] text-slate-500 font-mono">
            Sheet Ref: <span className="text-slate-400">{row.id}</span>
          </div>
        </div>
      ),
    },
    {
      key: "worker_name",
      header: "Field Technician",
      sortable: true,
      render: (val, row) => (
        <div className="flex items-center gap-2.5">
          <Avatar
            name={val}
            size="sm"
            className="ring-1 ring-slate-700 bg-brand-500/20 text-brand-300 font-bold"
          />
          <div>
            <div className="text-xs font-semibold text-white">{val}</div>
            <div className="text-[10px] text-slate-400 font-mono">{row.worker_phone}</div>
          </div>
        </div>
      ),
    },
    {
      key: "employer_name",
      header: "Customer",
      sortable: true,
      render: (val, row) => (
        <div>
          <div className="text-xs font-semibold text-slate-200">{val}</div>
          <div className="text-[10px] text-slate-400 font-mono">{row.employer_phone}</div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Scope State",
      sortable: true,
      render: (val, row) => {
        const hasAdditions = (row.additional_items?.length || 0) > 0;
        return (
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
              <Lock className="w-3 h-3 text-emerald-400" />
              Confirmed & Sealed
            </span>
            {hasAdditions && (
              <div className="flex items-center gap-1 text-[10px] text-amber-400 font-medium pl-1">
                <PlusCircle className="w-3 h-3" />
                <span>+Scope Appended</span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "base_items",
      header: "Tasks Breakdown",
      render: (_, row) => {
        const baseCount = row.base_items?.length || 0;
        const addCount = row.additional_items?.length || 0;
        return (
          <div className="text-xs space-y-0.5">
            <div className="text-slate-300 flex items-center gap-1">
              <Lock className="w-3 h-3 text-emerald-400" />
              <span>{baseCount} Base item{baseCount !== 1 ? "s" : ""}</span>
            </div>
            {addCount > 0 ? (
              <div className="text-amber-400 flex items-center gap-1 text-[11px]">
                <Layers className="w-3 h-3" />
                <span>+{addCount} Addendum item{addCount !== 1 ? "s" : ""}</span>
              </div>
            ) : (
              <span className="text-[10px] text-slate-500">No addendum</span>
            )}
          </div>
        );
      },
    },
    {
      key: "gross_total",
      header: "Reconciled Total",
      sortable: true,
      align: "right",
      render: (val, row) => (
        <div className="text-right">
          <div className="font-mono font-bold text-sm text-white">
            <CurrencyDisplay amount={val} />
          </div>
          <div className="text-[10px] text-slate-400">
            Net: <CurrencyDisplay amount={row.worker_net_payout} className="font-mono text-emerald-400" />
          </div>
        </div>
      ),
    },
    {
      key: "evidence",
      header: "Photo Evidence",
      render: (_, row) => {
        const beforeCount = row.before_photos?.length || 0;
        const afterCount = row.after_photos?.length || 0;
        return (
          <div className="text-xs flex items-center gap-1.5 text-slate-400">
            <Camera className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-mono">{beforeCount}B / {afterCount}A</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-mono">
              SHA256
            </span>
          </div>
        );
      },
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      render: (_, row) => (
        <Button
          variant="outline"
          size="xs"
          onClick={() => navigate(`/jobsheets/${row.job_id || row.id}`)}
          className="border-slate-700 hover:border-brand-500/50 hover:bg-brand-500/10 hover:text-brand-300"
          leftIcon={<Eye className="w-3.5 h-3.5" />}
        >
          Inspect
        </Button>
      ),
    },
  ];

  const statusFilterOptions = [
    { key: "ALL", label: "All Records", count: metrics.total },
    { key: "CONFIRMED", label: "Confirmed & Sealed", count: metrics.confirmed },
    { key: "ADDITIONAL_WORK_PENDING", label: "Additional Work Added", count: metrics.withAdditions },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span>Tamper-Proof Job Sheets Registry</span>
            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Cryptographically Sealed
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Confirmed field records, append-only on-site work orders, and side-by-side photographic evidence.
          </p>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Total Job Sheets</div>
            <div className="text-2xl font-black text-white mt-1 font-mono">{metrics.total}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Field assessment logs</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Sealed & Confirmed</div>
            <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">{metrics.confirmed}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Locked under DB triggers</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Lock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Additional Scope</div>
            <div className="text-2xl font-black text-amber-400 mt-1 font-mono">{metrics.withAdditions}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Append-only extensions</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <PlusCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Gross Job Volume</div>
            <div className="text-2xl font-black text-white mt-1 font-mono">
              <CurrencyDisplay amount={metrics.grossVolume} />
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              Worker Net: <CurrencyDisplay amount={metrics.workerVolume} />
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
            <Banknote className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-1 border-b border-slate-800 pb-3">
        {statusFilterOptions.map((opt) => {
          const isSelected = selectedStatus === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setSelectedStatus(opt.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isSelected
                  ? "bg-brand-500 text-white shadow-md shadow-brand-500/25"
                  : "bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
              }`}
            >
              <span>{opt.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isSelected ? "bg-black/25 text-white" : "bg-slate-800 text-slate-400"
                }`}
              >
                {opt.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={jobSheets}
        loading={isLoading}
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search job sheets by code, technician, customer..."
        emptyState={{
          title: "No job sheets found",
          description: "Try adjusting your search query or filter criteria.",
        }}
      />
    </div>
  );
}

export default JobSheetsListPage;
