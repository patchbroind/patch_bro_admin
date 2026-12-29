import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import DataTable from "@/components/common/DataTable";
import Modal from "@/components/common/Modal";
import { formatDateTime } from "@/lib/formatters";
import { AUDIT_ACTIONS } from "@/lib/constants";
import {
  FileSpreadsheet,
  Shield,
  Eye,
  Filter,
  CheckCircle2,
  Terminal,
} from "lucide-react";

export default function AuditLogs() {
  const [actionFilter, setActionFilter] = useState("ALL");
  const [selectedAudit, setSelectedAudit] = useState(null);

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["audit-logs", actionFilter],
    queryFn: () => marketplaceApi.getAuditLogs({ action: actionFilter }),
  });

  const columns = [
    {
      header: "Timestamp",
      accessor: "created_at",
      sortable: true,
      render: (val) => (
        <span className="text-xs font-mono text-slate-300">
          {formatDateTime(val)}
        </span>
      ),
    },
    {
      header: "Actor (Staff Admin)",
      accessor: "admin_name",
      sortable: true,
      render: (val, row) => (
        <div>
          <span className="font-semibold text-white">{val}</span>
          <span className="text-[10px] text-slate-400 block font-mono">
            {row.admin_email}
          </span>
        </div>
      ),
    },
    {
      header: "Action Type",
      accessor: "action",
      sortable: true,
      render: (val) => (
        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
          {val}
        </span>
      ),
    },
    {
      header: "Target Entity",
      accessor: "target_type",
      sortable: true,
      render: (val, row) => (
        <div className="text-xs">
          <span className="text-slate-300">{val}</span>
          <span className="text-[10px] text-slate-500 font-mono block">
            ID: {row.target_id}
          </span>
        </div>
      ),
    },
    {
      header: "Mandatory Audit Justification",
      accessor: "reason",
      render: (val) => (
        <p className="text-xs text-slate-300 line-clamp-1 max-w-sm italic">
          "{val}"
        </p>
      ),
    },
    {
      header: "IP Address",
      accessor: "ip_address",
      render: (val) => (
        <span className="text-[11px] font-mono text-slate-500">{val}</span>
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
          title="View full before/after state diff"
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
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
            SUPER ADMIN COMPLIANCE
          </span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight mt-1">
          Immutable System Audit Trail
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Permanent log of all financial overrides, withdrawal releases, dispute settlements, and configuration shifts.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="glass-card p-4 border-slate-800 flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          <Filter className="w-3.5 h-3.5 text-amber-400" />
          <span>Action Filter:</span>
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-500"
        >
          <option value="ALL">All Action Types</option>
          {Object.values(AUDIT_ACTIONS).map((act) => (
            <option key={act} value={act}>
              {act}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        data={logs}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search audit trail by reason, actor or entity ID..."
        searchKeys={["admin_name", "admin_email", "reason", "target_id"]}
      />

      {/* Audit Detail Modal with Before vs After Diff */}
      {selectedAudit && (
        <Modal
          isOpen={Boolean(selectedAudit)}
          onClose={() => setSelectedAudit(null)}
          title={`Audit Record: ${selectedAudit.action}`}
          subtitle={`Logged on ${formatDateTime(selectedAudit.created_at)} by ${selectedAudit.admin_name} (${selectedAudit.ip_address})`}
          maxWidth="max-w-3xl"
          footer={
            <button
              onClick={() => setSelectedAudit(null)}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
            >
              Close Inspector
            </button>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                Recorded Administrative Justification
              </span>
              <p className="text-sm text-slate-200 leading-relaxed font-medium">
                "{selectedAudit.reason}"
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-rose-400" />
                  Prior State (Before Mutation)
                </span>
                <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 font-mono text-[11px] overflow-x-auto max-h-60">
                  {selectedAudit.before_state
                    ? JSON.stringify(selectedAudit.before_state, null, 2)
                    : "// No prior record (Creation)"}
                </pre>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  Post State (After Mutation)
                </span>
                <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-emerald-300 font-mono text-[11px] overflow-x-auto max-h-60">
                  {selectedAudit.after_state
                    ? JSON.stringify(selectedAudit.after_state, null, 2)
                    : "// Record purged"}
                </pre>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
