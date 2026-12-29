import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import DataTable from "@/components/common/DataTable";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { DisputeStatusBadge } from "@/components/common/Badge";
import { formatDateTime } from "@/lib/formatters";
import { useNavigate } from "react-router-dom";
import { Scale, Eye, AlertTriangle } from "lucide-react";

export default function DisputesList() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const navigate = useNavigate();

  const { data: disputes = [], isLoading } = useQuery({
    queryKey: ["disputes", statusFilter],
    queryFn: () => marketplaceApi.getDisputes({ status: statusFilter }),
  });

  const columns = [
    {
      header: "Dispute ID",
      accessor: "id",
      sortable: true,
      render: (val) => (
        <span className="font-mono text-xs font-bold text-amber-400">{val}</span>
      ),
    },
    {
      header: "Job Code",
      accessor: "job_code",
      sortable: true,
      render: (val) => (
        <span className="font-mono text-xs font-semibold text-slate-300">{val}</span>
      ),
    },
    {
      header: "Employer (Complainant)",
      accessor: "employer_name",
      sortable: true,
      render: (val, row) => (
        <div>
          <p className="font-medium text-white">{val}</p>
          <span className="text-[11px] text-slate-400">{row.employer_phone}</span>
        </div>
      ),
    },
    {
      header: "Worker (Respondent)",
      accessor: "worker_name",
      sortable: true,
      render: (val, row) => (
        <div>
          <p className="font-medium text-emerald-400">{val}</p>
          <span className="text-[11px] text-slate-400">{row.worker_phone}</span>
        </div>
      ),
    },
    {
      header: "Disputed Amount",
      accessor: "dispute_amount",
      sortable: true,
      align: "right",
      render: (val) => (
        <CurrencyDisplay amount={val} className="text-sm font-bold text-white font-mono" />
      ),
    },
    {
      header: "Status",
      accessor: "status",
      sortable: true,
      render: (val) => <DisputeStatusBadge status={val} />,
    },
    {
      header: "Filed At",
      accessor: "created_at",
      sortable: true,
      render: (val) => (
        <span className="text-xs text-slate-400">{formatDateTime(val)}</span>
      ),
    },
    {
      header: "Actions",
      accessor: "id",
      skipExport: true,
      align: "center",
      render: (id) => (
        <button
          onClick={() => navigate(`/disputes/${id}`)}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title="Open Dispute Resolution Room"
        >
          <Eye className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          Customer & Worker Disputes Center
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Arbitrate quality conflicts, job sheet discrepancies, and financial escrow settlements.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {["ALL", "OPEN", "UNDER_INVESTIGATION", "RESOLVED_REFUNDED", "DISMISSED"].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
              statusFilter === st
                ? "bg-amber-500/20 text-amber-300 border-amber-500/50"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
            }`}
          >
            {st === "ALL" ? "All Disputes" : st.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {/* Table */}
      <DataTable
        data={disputes}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search disputes by ID, employer, or worker..."
        searchKeys={["id", "job_code", "employer_name", "worker_name", "reason"]}
      />
    </div>
  );
}
