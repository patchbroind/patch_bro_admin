import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import DataTable from "@/components/common/DataTable";
import { JobStateBadge } from "@/components/common/Badge";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { formatDateTime } from "@/lib/formatters";
import { JOB_LIFECYCLE_STATES } from "@/lib/constants";
import { useNavigate } from "react-router-dom";
import { Eye, Plus, Filter, FileText } from "lucide-react";

export default function JobsList() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const navigate = useNavigate();

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["jobs", statusFilter, categoryFilter],
    queryFn: () => marketplaceApi.getJobs({ status: statusFilter, category: categoryFilter }),
  });

  const columns = [
    {
      header: "Job Code",
      accessor: "code",
      sortable: true,
      render: (val, row) => (
        <div>
          <span className="font-mono font-bold text-amber-400">{val}</span>
          <p className="text-xs text-slate-400 line-clamp-1">{row.title}</p>
        </div>
      ),
    },
    {
      header: "Category",
      accessor: "category",
      sortable: true,
      render: (val) => (
        <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
          {val}
        </span>
      ),
    },
    {
      header: "Employer",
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
      header: "Assigned Worker",
      accessor: "worker_name",
      sortable: true,
      render: (val, row) =>
        val ? (
          <div>
            <p className="font-medium text-emerald-400">{val}</p>
            <span className="text-[11px] text-slate-400">{row.worker_phone}</span>
          </div>
        ) : (
          <span className="text-xs text-slate-500 italic">Matching in progress</span>
        ),
    },
    {
      header: "Lifecycle State",
      accessor: "status",
      sortable: true,
      render: (val) => <JobStateBadge status={val} />,
    },
    {
      header: "Final Amount",
      accessor: "final_amount",
      sortable: true,
      align: "right",
      render: (val, row) => (
        <div>
          <CurrencyDisplay amount={val} className="font-bold text-white font-mono" />
          <span className="text-[10px] text-slate-400 block">
            {row.payment_method === "CASH" ? "Cash-in-hand" : "Online Razorpay"}
          </span>
        </div>
      ),
    },
    {
      header: "Created",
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
      render: (val, row) => (
        <div className="flex items-center justify-center gap-1.5">
          <button
            onClick={() => navigate(`/jobs/${row.id}`)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="View Lifecycle & Matching Engine"
          >
            <Eye className="w-4 h-4" />
          </button>
          {row.has_job_sheet && (
            <button
              onClick={() => navigate(`/job-sheets/${row.id}`)}
              className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 transition-colors"
              title="Inspect Immutable Job Sheet"
            >
              <FileText className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Job Operations & Lifecycle Registry
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Tracking jobs across the 13 marketplace lifecycle states with matching engine inspection.
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-card p-4 border-slate-800 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          <Filter className="w-3.5 h-3.5 text-amber-400" />
          <span>Filters:</span>
        </div>

        {/* State Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-500"
        >
          <option value="ALL">All Lifecycle States (13)</option>
          {Object.values(JOB_LIFECYCLE_STATES).map((state) => (
            <option key={state} value={state}>
              {state.replace(/_/g, " ")}
            </option>
          ))}
        </select>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-500"
        >
          <option value="ALL">All Skilled Trades</option>
          <option value="Electrical">Electrical</option>
          <option value="Plumbing">Plumbing</option>
          <option value="Carpentry">Carpentry</option>
          <option value="HVAC / AC">HVAC / AC</option>
          <option value="Masonry">Masonry</option>
        </select>

        {(statusFilter !== "ALL" || categoryFilter !== "ALL") && (
          <button
            onClick={() => { setStatusFilter("ALL"); setCategoryFilter("ALL"); }}
            className="text-xs text-amber-400 hover:underline ml-auto"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Data Table */}
      <DataTable
        data={jobs}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search by job code, title, employer or worker..."
        searchKeys={["code", "title", "employer_name", "worker_name", "category"]}
      />
    </div>
  );
}
