import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { workersService } from "@/services/workersService";
import { DataTable } from "@/components/data/DataTable";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { StatusChip } from "@/components/ui/StatusChip";
import { PageHeader } from "@/components/layout/PageHeader";
import { formatCurrency, formatPhoneNumber } from "@/lib/formatters";
import { Star, Eye, ShieldAlert, CheckCircle2, AlertTriangle, Radio } from "lucide-react";

export function WorkersListPage() {
  const navigate = useNavigate();
  const [kycFilter, setKycFilter] = useState("ALL");
  const [blockedFilter, setBlockedFilter] = useState("ALL");
  const [availabilityFilter, setAvailabilityFilter] = useState("ALL");

  const { data: workers = [], isLoading } = useQuery({
    queryKey: [
      "workers",
      {
        kyc_status: kycFilter,
        is_blocked: blockedFilter === "ALL" ? undefined : blockedFilter === "BLOCKED",
        availability: availabilityFilter,
      },
    ],
    queryFn: () =>
      workersService.getAll({
        kyc_status: kycFilter,
        is_blocked: blockedFilter === "ALL" ? undefined : blockedFilter === "BLOCKED",
        availability: availabilityFilter,
      }),
  });

  const columns = useMemo(
    () => [
      {
        header: "Skilled Technician",
        accessor: "full_name",
        sortable: true,
        render: (val, row) => (
          <div className="flex items-center gap-3">
            <Avatar
              name={val}
              src={row.avatar_url}
              size="sm"
              status={row.is_online ? "online" : "offline"}
            />
            <div className="min-w-0">
              <span className="font-semibold text-white truncate block">{val}</span>
              <span className="text-[11px] text-slate-400 font-mono block">
                {formatPhoneNumber(row.phone)}
              </span>
            </div>
          </div>
        ),
      },
      {
        header: "Categories & Skills",
        accessor: "skills",
        render: (skills) => (
          <div className="flex flex-wrap gap-1 max-w-xs">
            {(skills || []).slice(0, 2).map((s, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700"
              >
                {s}
              </span>
            ))}
            {(skills || []).length > 2 && (
              <span className="text-[10px] text-slate-500 font-mono">
                +{skills.length - 2}
              </span>
            )}
          </div>
        ),
      },
      {
        header: "Rating",
        accessor: "rating",
        sortable: true,
        render: (val, row) => (
          <div className="flex items-center gap-1 text-xs font-bold text-brand-400 font-mono">
            <Star className="w-3.5 h-3.5 fill-brand-400" />
            <span>{val ? val.toFixed(1) : "—"}</span>
            <span className="text-[10px] text-slate-500 font-normal">
              ({row.total_reviews || 0})
            </span>
          </div>
        ),
      },
      {
        header: "Jobs Done",
        accessor: "completed_jobs_count",
        sortable: true,
        align: "center",
        render: (val) => (
          <span className="font-mono text-xs font-bold text-white">
            {val || 0}
          </span>
        ),
      },
      {
        header: "Wallet Balance",
        accessor: "wallet",
        sortable: true,
        align: "right",
        render: (wallet) => {
          const balance = wallet?.balance ?? 0;
          const isBreached = balance <= -1000;
          const isNegative = balance < 0;

          return (
            <div className="text-right space-y-0.5">
              <span
                className={`font-mono text-xs font-bold block ${
                  isBreached
                    ? "text-rose-400"
                    : isNegative
                    ? "text-amber-400"
                    : "text-emerald-400"
                }`}
              >
                {formatCurrency(balance)}
              </span>
              {isBreached && (
                <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-black bg-rose-950 text-rose-300 border border-rose-800 tracking-wider">
                  BLOCKED (&lt; -₹1k)
                </span>
              )}
            </div>
          );
        },
      },
      {
        header: "Verification",
        accessor: "kyc_status",
        sortable: true,
        align: "center",
        render: (status) => (
          <StatusChip status={status || "PENDING"} size="xs" />
        ),
      },
      {
        header: "Block Flag",
        accessor: "wallet",
        sortable: true,
        align: "center",
        render: (wallet, row) => {
          const isBlocked = wallet?.is_blocked || row.is_blocked;
          return isBlocked ? (
            <Badge variant="danger" size="xs">
              Suspended
            </Badge>
          ) : (
            <Badge variant="success" size="xs">
              Active
            </Badge>
          );
        },
      },
      {
        header: "Availability",
        accessor: "is_online",
        sortable: true,
        align: "center",
        render: (isOnline) =>
          isOnline ? (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Online</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
              <span>Offline</span>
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
            onClick={() => navigate(`/workers/${id}`)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-brand-500 hover:text-slate-950 text-slate-300 transition-colors"
            title="Inspect Worker Profile & KYC"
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
        title="Skilled Worker Network"
        subtitle="Manage technicians, verification status, trade categories, wallet overdrafts, and availability."
        badge={
          <Badge variant="neutral" size="sm">
            {workers.length} Registered Technicians
          </Badge>
        }
      />

      <DataTable
        data={workers}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search workers by name, phone, trade skills..."
        searchKeys={["full_name", "phone", "email", "skills"]}
        filename="workers_directory"
        filterSlot={
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* KYC Status Filter */}
            <select
              value={kycFilter}
              onChange={(e) => setKycFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-brand-500"
            >
              <option value="ALL">All KYC States</option>
              <option value="VERIFIED">Verified</option>
              <option value="PENDING">Pending Review</option>
              <option value="REJECTED">Rejected</option>
            </select>

            {/* Block Filter */}
            <select
              value={blockedFilter}
              onChange={(e) => setBlockedFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-brand-500"
            >
              <option value="ALL">All Account States</option>
              <option value="ACTIVE">Active Technicians</option>
              <option value="BLOCKED">Blocked / Overdraft Breaches</option>
            </select>

            {/* Availability Filter */}
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-brand-500"
            >
              <option value="ALL">All Availabilities</option>
              <option value="ONLINE">Online Dispatch Ready</option>
              <option value="OFFLINE">Offline</option>
            </select>
          </div>
        }
      />
    </div>
  );
}

export default WorkersListPage;
