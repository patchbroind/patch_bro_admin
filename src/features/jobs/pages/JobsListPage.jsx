import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { DataTable } from "@/components/data/DataTable";
import { StatusChip } from "@/components/data/StatusChip";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { formatDateTime } from "@/lib/formatters";
import { ForceCancelModal } from "../components/JobActionModals";
import {
  Eye,
  FileText,
  XCircle,
  MapPin,
  Calendar,
  Filter,
  Search,
  Briefcase,
  Layers,
} from "lucide-react";

const ALL_13_STATES = [
  { id: "ALL", label: "All 13 States" },
  { id: "draft", label: "Draft" },
  { id: "inviting", label: "Inviting" },
  { id: "assigned", label: "Assigned" },
  { id: "on_the_way", label: "On The Way" },
  { id: "arrived", label: "Arrived" },
  { id: "job_sheet_pending", label: "Sheet Pending" },
  { id: "job_sheet_confirmed", label: "Confirmed" },
  { id: "in_progress", label: "In Progress" },
  { id: "additional_work", label: "Additional Work" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
  { id: "disputed", label: "Disputed" },
  { id: "expired", label: "Expired" },
];

export function JobsListPage() {
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [dateRangeFilter, setDateRangeFilter] = useState("ALL"); // ALL, TODAY, 7D, 30D
  const [locationQuery, setLocationQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Force cancel modal
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedJobToCancel, setSelectedJobToCancel] = useState(null);

  // Status counts query
  const { data: statusCounts = {} } = useQuery({
    queryKey: ["jobs-status-counts"],
    queryFn: () => marketplaceApi.getJobStatusCounts(),
    refetchInterval: 15000,
  });

  // Categories for filter query
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => marketplaceApi.getCategories(),
  });

  // Jobs query with filters
  const { data: jobs = [], isLoading } = useQuery({
    queryKey: [
      "jobs",
      {
        status: statusFilter,
        category: categoryFilter,
        dateRange: dateRangeFilter,
        location: locationQuery,
        search: searchQuery,
      },
    ],
    queryFn: async () => {
      let startDate = null;
      const now = new Date();
      if (dateRangeFilter === "TODAY") {
        startDate = new Date(now.setHours(0, 0, 0, 0)).toISOString();
      } else if (dateRangeFilter === "7D") {
        startDate = new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString();
      } else if (dateRangeFilter === "30D") {
        startDate = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString();
      }

      return marketplaceApi.getJobs({
        status: statusFilter,
        category: categoryFilter,
        startDate,
        location: locationQuery,
        search: searchQuery,
      });
    },
  });

  const columns = [
    {
      header: "Job Code & Title",
      accessor: "code",
      sortable: true,
      render: (val, row) => (
        <div className="space-y-0.5">
          <span className="font-mono text-xs font-bold text-amber-400 hover:underline cursor-pointer" onClick={() => navigate(`/jobs/${row.id}`)}>
            {val}
          </span>
          <p className="text-xs font-medium text-white line-clamp-1">{row.title}</p>
          <p className="text-[10px] text-slate-400 flex items-center gap-1">
            <MapPin className="w-2.5 h-2.5 text-slate-500" />
            <span className="line-clamp-1">{row.address}</span>
          </p>
        </div>
      ),
    },
    {
      header: "Category",
      accessor: "category",
      sortable: true,
      render: (val) => (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-900 text-slate-300 border border-slate-800">
          {val}
        </span>
      ),
    },
    {
      header: "Customer",
      accessor: "employer_name",
      sortable: true,
      render: (val, row) => (
        <div className="space-y-0.5">
          <span className="font-semibold text-xs text-white block">{val}</span>
          <span className="text-[10px] text-slate-400">{row.employer_phone}</span>
        </div>
      ),
    },
    {
      header: "Technician",
      accessor: "worker_name",
      sortable: true,
      render: (val, row) =>
        val ? (
          <div className="space-y-0.5">
            <span className="font-semibold text-xs text-emerald-400 block">{val}</span>
            <span className="text-[10px] text-slate-400">{row.worker_phone}</span>
          </div>
        ) : (
          <span className="text-xs text-amber-400/80 italic flex items-center gap-1 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            Dispatching...
          </span>
        ),
    },
    {
      header: "Lifecycle State",
      accessor: "status",
      sortable: true,
      render: (val) => <StatusChip status={val} size="sm" />,
    },
    {
      header: "Dispatched",
      accessor: "created_at",
      sortable: true,
      render: (val) => (
        <span className="text-xs text-slate-400 font-mono">
          {formatDateTime(val, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
        </span>
      ),
    },
    {
      header: "Amount",
      accessor: "final_amount",
      sortable: true,
      align: "right",
      render: (val, row) => (
        <div>
          <CurrencyDisplay amount={val} className="font-bold text-white font-mono text-xs" />
          <span
            className={`text-[10px] block font-semibold ${
              row.payment_method === "CASH" ? "text-amber-400" : "text-sky-400"
            }`}
          >
            {row.payment_method === "CASH" ? "Cash Flow" : "Razorpay"}
          </span>
        </div>
      ),
    },
    {
      header: "Actions",
      accessor: "id",
      skipExport: true,
      align: "center",
      render: (id, row) => (
        <div className="flex items-center justify-center gap-1.5">
          <button
            onClick={() => navigate(`/jobs/${row.id}`)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Inspect Job Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          {row.has_job_sheet && (
            <button
              onClick={() => navigate(`/jobsheets/${row.id}`)}
              className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 transition-colors"
              title="Inspect Sealed Job Sheet"
            >
              <FileText className="w-4 h-4" />
            </button>
          )}
          {!["completed", "cancelled"].includes(String(row.status).toLowerCase()) && (
            <button
              onClick={() => {
                setSelectedJobToCancel(row);
                setCancelModalOpen(true);
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
              title="Administrative Force Cancel"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Marketplace Jobs Registry
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time monitoring across 13 lifecycle states with location mapping and dispute overrides.
          </p>
        </div>
      </div>

      {/* 13-State Status Filter Chips with Counts */}
      <div className="glass-card p-3 border-slate-800 space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-amber-400" />
            Filter by Lifecycle State:
          </span>
          <span className="text-[11px] font-mono text-slate-500">
            Total {statusCounts.ALL ?? jobs.length} Jobs
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin">
          {ALL_13_STATES.map((st) => {
            const count = statusCounts[st.id] ?? 0;
            const isSelected = statusFilter === st.id;

            return (
              <button
                key={st.id}
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-2 border transition-all ${
                  isSelected
                    ? "bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20"
                    : "bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-800"
                }`}
              >
                <span>{st.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                    isSelected
                      ? "bg-slate-950 text-amber-300"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-Dimensional Filter Bar: Category, Date Range, Location */}
      <div className="glass-card p-4 border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Category Dropdown */}
        <div>
          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
            Trade Category
          </label>
          <div className="relative">
            <Layers className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">All Trade Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date Range Selector */}
        <div>
          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
            Date Range
          </label>
          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <select
              value={dateRangeFilter}
              onChange={(e) => setDateRangeFilter(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">All Time History</option>
              <option value="TODAY">Created Today</option>
              <option value="7D">Past 7 Days</option>
              <option value="30D">Past 30 Days</option>
            </select>
          </div>
        </div>

        {/* Location Search */}
        <div>
          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
            Location / Area Search
          </label>
          <div className="relative">
            <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="Filter by city, area, pincode..."
              className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Global Text Search */}
        <div>
          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
            Job / Party Search
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Code, customer, worker..."
              className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Jobs DataTable */}
      <DataTable
        data={jobs}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Filter listed table rows..."
        searchKeys={["code", "title", "employer_name", "worker_name", "address"]}
        filename="jobs-registry"
      />

      {/* Force Cancel Modal */}
      <ForceCancelModal
        isOpen={cancelModalOpen}
        onClose={() => {
          setCancelModalOpen(false);
          setSelectedJobToCancel(null);
        }}
        job={selectedJobToCancel}
      />
    </div>
  );
}
export default JobsListPage;
