import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDisputes } from "../hooks/useDisputes";
import { DataTable } from "@/components/data/DataTable";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { formatDateTime } from "@/lib/formatters";
import { Eye, AlertTriangle, Clock, CheckCircle2, XCircle, Scale } from "lucide-react";
import DisputeSlaTimer from "../components/DisputeSlaTimer";

const STATUS_FILTERS = [
  { key: "ALL", label: "All" },
  { key: "OPEN", label: "Open" },
  { key: "UNDER_REVIEW", label: "Under Review" },
  { key: "RESOLVED", label: "Resolved" },
  { key: "CLOSED", label: "Closed" },
];

const PRIORITY_COLORS = {
  URGENT: "bg-rose-950 text-rose-300 border-rose-800",
  HIGH: "bg-orange-950 text-orange-300 border-orange-800",
  MEDIUM: "bg-amber-950 text-amber-300 border-amber-800",
  LOW: "bg-slate-800 text-slate-400 border-slate-700",
};

const STATUS_COLORS = {
  OPEN: "bg-rose-950 text-rose-300 border-rose-800",
  UNDER_REVIEW: "bg-amber-950 text-amber-300 border-amber-800",
  RESOLVED: "bg-emerald-950 text-emerald-300 border-emerald-800",
  CLOSED: "bg-slate-800 text-slate-400 border-slate-700",
  DISMISSED: "bg-slate-800 text-slate-400 border-slate-700",
};

export function DisputesListPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const navigate = useNavigate();
  const { data: disputes = [], isLoading, error } = useDisputes({ status: statusFilter });

  // KPI counts
  const open = disputes.filter((d) => d.status === "OPEN").length;
  const urgent = disputes.filter((d) => d.priority === "URGENT").length;
  const resolved = disputes.filter((d) => ["RESOLVED", "CLOSED", "DISMISSED"].includes(d.status)).length;

  const columns = [
    {
      key: "id",
      header: "Dispute ID",
      sortable: true,
      width: "w-28",
      render: (val) => <span className="font-mono text-xs font-bold text-brand-400">{val}</span>,
    },
    {
      key: "priority",
      header: "Priority",
      sortable: true,
      width: "w-24",
      render: (val) => (
        <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${PRIORITY_COLORS[val] || PRIORITY_COLORS.LOW}`}>
          {val}
        </span>
      ),
    },
    {
      key: "job_code",
      header: "Job",
      sortable: true,
      render: (val) => <span className="font-mono text-xs text-slate-300">{val}</span>,
    },
    {
      key: "employer_name",
      header: "Customer",
      sortable: true,
      render: (val) => <span className="text-sm font-medium text-white">{val}</span>,
    },
    {
      key: "worker_name",
      header: "Technician",
      sortable: true,
      render: (val) => <span className="text-sm font-medium text-emerald-400">{val}</span>,
    },
    {
      key: "dispute_amount",
      header: "Amount",
      sortable: true,
      align: "right",
      render: (val) => <CurrencyDisplay amount={val} className="font-bold text-white font-mono text-xs" />,
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (val) => (
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_COLORS[val] || STATUS_COLORS.CLOSED}`}>
          {val.replace(/_/g, " ")}
        </span>
      ),
    },
    {
      key: "sla_deadline",
      header: "SLA",
      render: (val, row) => {
        if (["RESOLVED", "CLOSED", "DISMISSED"].includes(row.status)) return <span className="text-xs text-slate-600">—</span>;
        return <DisputeSlaTimer deadline={val} />;
      },
    },
    {
      key: "id",
      header: "Actions",
      align: "center",
      skipExport: true,
      render: (id) => (
        <button
          onClick={() => navigate(`/disputes/${id}`)}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-brand-500/20 text-slate-300 hover:text-brand-300 border border-slate-700 hover:border-brand-700 transition-colors"
          title="Open Resolution Center"
        >
          <Eye className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Open Disputes" value={open} icon={<Scale className="w-5 h-5 text-rose-400" />} color="rose" />
        <KpiCard label="Urgent" value={urgent} icon={<AlertTriangle className="w-5 h-5 text-orange-400" />} color="orange" />
        <KpiCard label="Under Review" value={disputes.filter((d) => d.status === "UNDER_REVIEW").length} icon={<Clock className="w-5 h-5 text-amber-400" />} color="amber" />
        <KpiCard label="Resolved" value={resolved} icon={<CheckCircle2 className="w-5 h-5 text-emerald-400" />} color="emerald" />
      </div>

      {/* Status Filter Chips */}
      <div className="flex items-center gap-2 flex-wrap">
        {STATUS_FILTERS.map((f) => {
          const count = f.key === "ALL" ? disputes.length : disputes.filter((d) => d.status === f.key).length;
          return (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                statusFilter === f.key
                  ? "bg-brand-500/20 border-brand-600 text-brand-300"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600"
              }`}
            >
              {f.label}
              <span className="ml-1.5 opacity-60">({count})</span>
            </button>
          );
        })}
      </div>

      <DataTable
        columns={columns}
        data={disputes}
        loading={isLoading}
        error={error?.message}
        emptyState={
          <div className="py-16 text-center text-slate-500 text-sm">
            <Scale className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p>No disputes match the current filter.</p>
          </div>
        }
      />
    </div>
  );
}

function KpiCard({ label, value, icon, color }) {
  const colorMap = {
    rose: "bg-rose-950/30 border-rose-900/50",
    orange: "bg-orange-950/30 border-orange-900/50",
    amber: "bg-amber-950/30 border-amber-900/50",
    emerald: "bg-emerald-950/30 border-emerald-900/50",
  };
  return (
    <div className={`rounded-xl border p-4 flex items-center gap-3 ${colorMap[color]}`}>
      <div className="flex-shrink-0">{icon}</div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-xs text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export default DisputesListPage;
