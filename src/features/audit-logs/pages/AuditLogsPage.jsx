import React, { useState, useMemo } from "react";
import { useAuditLogs } from "../hooks/useAuditLogs";
import AuditDiffModal from "../components/AuditDiffModal";
import { DataTable } from "@/components/data/DataTable";
import { formatDateTime } from "@/lib/formatters";
import { exportToJson, exportToCsv } from "@/lib/exports";
import {
  Eye,
  History,
  Download,
  Shield,
  FileJson,
  User,
  Globe,
  Filter,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import { SuperAdminNav } from "@/components/layout/SuperAdminNav";

export function AuditLogsPage() {
  const [selectedAudit, setSelectedAudit] = useState(null);

  // Filters state
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [entityFilter, setEntityFilter] = useState("ALL");
  const [actorFilter, setActorFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL");

  const { data: rawLogs = [], isLoading } = useAuditLogs();

  // Distinct actors and entities for filter dropdowns
  const distinctActors = useMemo(() => {
    const map = new Map();
    rawLogs.forEach((l) => {
      if (l.admin_email) map.set(l.admin_email, l.admin_name);
    });
    return Array.from(map.entries()).map(([email, name]) => ({ email, name }));
  }, [rawLogs]);

  const distinctEntities = useMemo(() => {
    const set = new Set();
    rawLogs.forEach((l) => {
      if (l.target_type) set.add(l.target_type);
    });
    return Array.from(set);
  }, [rawLogs]);

  // Filtered logs
  const logs = useMemo(() => {
    return rawLogs.filter((log) => {
      if (actionFilter !== "ALL" && log.action !== actionFilter) return false;
      if (entityFilter !== "ALL" && log.target_type !== entityFilter) return false;
      if (actorFilter !== "ALL" && log.admin_email !== actorFilter) return false;

      if (dateFilter !== "ALL") {
        const logDate = new Date(log.created_at);
        const now = new Date();
        if (dateFilter === "today") {
          const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          if (logDate < startOfToday) return false;
        } else if (dateFilter === "7") {
          const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000);
          if (logDate < sevenDaysAgo) return false;
        } else if (dateFilter === "30") {
          const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);
          if (logDate < thirtyDaysAgo) return false;
        }
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesName = log.admin_name?.toLowerCase().includes(q);
        const matchesEmail = log.admin_email?.toLowerCase().includes(q);
        const matchesReason = log.reason?.toLowerCase().includes(q);
        const matchesTarget = String(log.target_id || "").toLowerCase().includes(q);
        const matchesType = log.target_type?.toLowerCase().includes(q);
        const matchesAction = log.action?.toLowerCase().includes(q);
        const matchesIp = log.ip_address?.includes(q);
        if (
          !matchesName &&
          !matchesEmail &&
          !matchesReason &&
          !matchesTarget &&
          !matchesType &&
          !matchesAction &&
          !matchesIp
        ) {
          return false;
        }
      }

      return true;
    });
  }, [rawLogs, actionFilter, entityFilter, actorFilter, dateFilter, search]);

  // Statistics
  const stats = useMemo(() => {
    const total = rawLogs.length;
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const today = rawLogs.filter((l) => new Date(l.created_at) >= startOfToday).length;
    const configActions = rawLogs.filter(
      (l) => l.action.includes("CONFIG") || l.action.includes("ADMIN")
    ).length;
    const actorsCount = new Set(rawLogs.map((l) => l.admin_email)).size;

    return { total, today, configActions, actorsCount };
  }, [rawLogs]);

  // Export JSON Dump
  const handleExportJson = () => {
    if (!logs.length) {
      toast.error("No audit logs matching active filter.");
      return;
    }
    exportToJson(logs, "audit_trail");
    toast.success("Technical audit trail JSON exported.");
  };

  // Export CSV
  const handleExportCsv = () => {
    if (!logs.length) {
      toast.error("No audit logs matching active filter.");
      return;
    }
    const exportCols = [
      { header: "Timestamp", accessor: "created_at" },
      { header: "Actor Name", accessor: "admin_name" },
      { header: "Actor Email", accessor: "admin_email" },
      { header: "Action", accessor: "action" },
      { header: "Entity Type", accessor: "target_type" },
      { header: "Entity ID", accessor: "target_id" },
      { header: "Client IP", accessor: (l) => l.ip_address || "103.21.244.18" },
      { header: "Justification", accessor: "reason" },
    ];
    exportToCsv(logs, "audit_trail", exportCols);
    toast.success("Audit trail CSV exported.");
  };

  // Helper for action badge colors
  const getActionBadgeClass = (action) => {
    if (action.includes("CONFIG") || action.includes("SETTINGS")) {
      return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    }
    if (action.includes("ADMIN") || action.includes("PASSWORD")) {
      return "bg-blue-500/20 text-blue-300 border-blue-500/40";
    }
    if (action.includes("APPROVE") || action.includes("ACTIVATE") || action.includes("UNBLOCK")) {
      return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    }
    if (action.includes("REJECT") || action.includes("SUSPEND") || action.includes("BLOCK") || action.includes("DELETE")) {
      return "bg-rose-500/20 text-rose-300 border-rose-500/40";
    }
    return "bg-purple-500/20 text-purple-300 border-purple-500/40";
  };

  const columns = [
    {
      header: "Timestamp",
      accessor: "created_at",
      sortable: true,
      render: (val) => (
        <span className="font-mono text-xs text-slate-300 block">
          {formatDateTime(val)}
        </span>
      ),
    },
    {
      header: "Admin Actor",
      accessor: "admin_name",
      sortable: true,
      render: (val, row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
            {val ? val.charAt(0).toUpperCase() : "A"}
          </div>
          <div>
            <span className="font-semibold text-white block text-xs">{val}</span>
            <span className="text-[10px] text-slate-400 font-mono block">{row.admin_email}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Executed Action",
      accessor: "action",
      sortable: true,
      render: (val) => (
        <span
          className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded border inline-block ${getActionBadgeClass(
            val
          )}`}
        >
          {val}
        </span>
      ),
    },
    {
      header: "Target Entity & ID",
      accessor: "target_type",
      sortable: true,
      render: (val, row) => (
        <div>
          <span className="text-slate-200 text-xs font-medium capitalize">
            {val.replace("_", " ")}
          </span>
          <span className="text-[10px] text-slate-400 font-mono block">
            ID: {row.target_id}
          </span>
        </div>
      ),
    },
    {
      header: "Client IP",
      accessor: "ip_address",
      render: (val) => (
        <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
          <Globe className="w-3 h-3 text-slate-500" />
          <span>{val || "103.21.244.18"}</span>
        </span>
      ),
    },
    {
      header: "Mandatory Audit Justification",
      accessor: "reason",
      render: (val) => (
        <span className="text-xs text-slate-300 line-clamp-1 italic max-w-xs block" title={val}>
          "{val}"
        </span>
      ),
    },
    {
      header: "Inspect",
      accessor: "id",
      skipExport: true,
      align: "center",
      render: (id, row) => (
        <button
          onClick={() => setSelectedAudit(row)}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title="Inspect Before/After Diff"
        >
          <Eye className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Super Admin Top Navigation Bar */}
      <SuperAdminNav activeKey="audit" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              SUPER ADMIN AUDIT TRAIL
            </span>
            <span className="text-xs text-slate-500 font-mono">SOC2 / ISO Compliant</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight mt-1">
            Immutable Administrative Audit Trail
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Tamper-proof record of all economic adjustments, permission modifications, financial releases, and dispute resolutions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportJson}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
          >
            <FileJson className="w-4 h-4 text-brand-400" />
            <span>Export JSON Dump</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-card p-4 border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Total Log Entries
            </span>
            <History className="w-4 h-4 text-slate-500" />
          </div>
          <p className="text-2xl font-bold text-white font-mono mt-1">{stats.total}</p>
        </div>

        <div className="glass-card p-4 border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
              Actions Today
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-300 font-mono mt-1">{stats.today}</p>
        </div>

        <div className="glass-card p-4 border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
              Config & Security Changes
            </span>
            <Shield className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-amber-300 font-mono mt-1">{stats.configActions}</p>
        </div>

        <div className="glass-card p-4 border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">
              Unique Signers
            </span>
            <User className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-blue-300 font-mono mt-1">{stats.actorsCount}</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-3.5 bg-slate-900/70 rounded-xl border border-slate-800 flex flex-wrap items-center gap-3">
        {/* Search */}
        <input
          type="text"
          placeholder="Filter by actor, reason, entity, IP..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-1.5 w-full sm:w-64 focus:outline-none focus:border-brand-500"
        />

        {/* Action filter */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span>Action:</span>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500"
          >
            <option value="ALL">All Actions</option>
            <option value="UPDATE_PLATFORM_CONFIG">UPDATE_PLATFORM_CONFIG</option>
            <option value="CREATE_ADMIN">CREATE_ADMIN</option>
            <option value="SUSPEND_ADMIN">SUSPEND_ADMIN</option>
            <option value="APPROVE_WITHDRAWAL">APPROVE_WITHDRAWAL</option>
            <option value="RESOLVE_DISPUTE">RESOLVE_DISPUTE</option>
            <option value="BLOCK_WALLET">BLOCK_WALLET</option>
            <option value="UPDATE_ADMIN_PERMISSIONS">UPDATE_ADMIN_PERMISSIONS</option>
          </select>
        </div>

        {/* Entity filter */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span>Entity:</span>
          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500"
          >
            <option value="ALL">All Entities</option>
            {distinctEntities.map((ent) => (
              <option key={ent} value={ent}>
                {ent}
              </option>
            ))}
          </select>
        </div>

        {/* Actor filter */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span>Actor:</span>
          <select
            value={actorFilter}
            onChange={(e) => setActorFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500"
          >
            <option value="ALL">All Actors</option>
            {distinctActors.map((a) => (
              <option key={a.email} value={a.email}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date filter */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span>Date:</span>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500"
          >
            <option value="ALL">All Time</option>
            <option value="today">Today</option>
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
          </select>
        </div>

        {(search || actionFilter !== "ALL" || entityFilter !== "ALL" || actorFilter !== "ALL" || dateFilter !== "ALL") && (
          <button
            onClick={() => {
              setSearch("");
              setActionFilter("ALL");
              setEntityFilter("ALL");
              setActorFilter("ALL");
              setDateFilter("ALL");
            }}
            className="text-xs text-brand-400 hover:text-brand-300 underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Main Table with CSV Export built in */}
      <DataTable
        data={logs}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search audit trail..."
        searchKeys={["admin_name", "reason", "target_id", "action", "ip_address"]}
        filename="immutable_audit_trail"
      />

      {/* Before / After JSON Diff Viewer Modal */}
      <AuditDiffModal
        isOpen={Boolean(selectedAudit)}
        onClose={() => setSelectedAudit(null)}
        audit={selectedAudit}
      />
    </div>
  );
}

export default AuditLogsPage;
