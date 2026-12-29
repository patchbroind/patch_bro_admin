import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { employersService } from "@/services/employersService";
import { DataTable } from "@/components/data/DataTable";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { formatCurrency, formatPhoneNumber, formatDate } from "@/lib/formatters";
import {
  Eye,
  ShieldCheck,
  UserSquare2,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export function EmployersListPage() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [trustedFilter, setTrustedFilter] = useState("ALL");

  const { data: employers = [], isLoading } = useQuery({
    queryKey: ["employers", { status: statusFilter, trusted: trustedFilter }],
    queryFn: () =>
      employersService.getAll({
        status: statusFilter,
        trusted: trustedFilter,
      }),
  });

  const columns = useMemo(
    () => [
      {
        header: "Employer / Customer",
        accessor: "full_name",
        sortable: true,
        render: (val, row) => (
          <div className="flex items-center gap-3">
            <Avatar name={val} src={row.avatar_url} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-white truncate">{val}</span>
                {row.is_trusted && (
                  <span title="Trusted Customer">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-400 block truncate">{row.email}</span>
            </div>
          </div>
        ),
      },
      {
        header: "Phone Number",
        accessor: "phone",
        render: (val) => (
          <span className="text-xs text-slate-300 font-mono">
            {formatPhoneNumber(val)}
          </span>
        ),
      },
      {
        header: "Jobs Posted",
        accessor: "jobs_posted",
        sortable: true,
        align: "center",
        render: (val, row) => (
          <span className="font-mono text-xs font-bold text-white">
            {val ?? row.total_jobs ?? 0}
          </span>
        ),
      },
      {
        header: "Completed",
        accessor: "completed",
        sortable: true,
        align: "center",
        render: (val, row) => (
          <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 font-semibold">
            <CheckCircle2 className="w-3 h-3" />
            <span>{val ?? Math.max(0, (row.total_jobs || 1) - 1)}</span>
          </span>
        ),
      },
      {
        header: "Cancelled",
        accessor: "cancelled",
        sortable: true,
        align: "center",
        render: (val) => (
          <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-400">
            {val > 0 ? (
              <span className="text-rose-400 font-semibold">{val}</span>
            ) : (
              <span>0</span>
            )}
          </span>
        ),
      },
      {
        header: "Total Spend",
        accessor: "total_spent",
        sortable: true,
        align: "right",
        render: (val) => (
          <span className="font-mono font-bold text-brand-400 text-xs">
            {formatCurrency(val || 0)}
          </span>
        ),
      },
      {
        header: "Trust Level",
        accessor: "is_trusted",
        sortable: true,
        align: "center",
        render: (isTrusted) =>
          isTrusted ? (
            <Badge variant="primary" size="xs">
              Trusted
            </Badge>
          ) : (
            <Badge variant="neutral" size="xs">
              Standard
            </Badge>
          ),
      },
      {
        header: "Account Status",
        accessor: "status",
        sortable: true,
        align: "center",
        render: (status) =>
          status === "suspended" ? (
            <Badge variant="danger" size="xs">
              Suspended
            </Badge>
          ) : (
            <Badge variant="success" size="xs">
              Active
            </Badge>
          ),
      },
      {
        header: "Joined On",
        accessor: "created_at",
        sortable: true,
        render: (val) => (
          <span className="text-xs text-slate-400 font-mono">
            {formatDate(val)}
          </span>
        ),
      },
      {
        header: "Actions",
        accessor: "id",
        skipExport: true,
        align: "center",
        render: (id) => (
          <button
            type="button"
            onClick={() => navigate(`/employers/${id}`)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-brand-500 hover:text-slate-950 text-slate-300 transition-colors"
            title="Inspect Employer Profile"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        ),
      },
    ],
    [navigate]
  );

  return (
    <div className="space-y-6 pb-12 animate-in fade-in-50 duration-200">
      <PageHeader
        title="Employer & Customer Directory"
        subtitle="Manage customer profiles, order history, spending metrics, and account status."
        badge={
          <Badge variant="neutral" size="sm">
            {employers.length} Registered
          </Badge>
        }
      />

      <DataTable
        data={employers}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search employers by name, phone, email..."
        searchKeys={["full_name", "phone", "email", "address"]}
        filename="employers_directory"
        filterSlot={
          <div className="flex items-center gap-2 text-xs">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-brand-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="suspended">Suspended Only</option>
            </select>

            <select
              value={trustedFilter}
              onChange={(e) => setTrustedFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-brand-500"
            >
              <option value="ALL">All Trust Levels</option>
              <option value="true">Trusted Customers</option>
              <option value="false">Standard Customers</option>
            </select>
          </div>
        }
      />
    </div>
  );
}

export default EmployersListPage;
