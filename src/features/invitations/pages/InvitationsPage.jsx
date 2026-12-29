import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Zap,
  Filter,
  UserCheck,
  Timer,
  ChevronRight,
} from "lucide-react";
import { DataTable } from "@/components/data/DataTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatusChip } from "@/components/ui/StatusChip";
import { Avatar } from "@/components/ui/Avatar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ExpiryCountdown } from "../components/ExpiryCountdown";
import { useInvitations, useResendInvitation } from "../hooks/useInvitations";
import { formatDateTime } from "@/lib/formatters";

export function InvitationsPage() {
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [resendingInvitation, setResendingInvitation] = useState(null);

  const filters = useMemo(
    () => ({
      status: selectedStatus,
      category: selectedCategory,
      search: searchQuery,
    }),
    [selectedStatus, selectedCategory, searchQuery]
  );

  const { data: rawInvitations = [], isLoading } = useInvitations(filters);
  const resendMutation = useResendInvitation();

  // Metric computations across full dataset
  const metrics = useMemo(() => {
    const total = rawInvitations.length;
    const pending = rawInvitations.filter((i) => i.status === "pending").length;
    const accepted = rawInvitations.filter((i) => i.status === "accepted").length;
    const declined = rawInvitations.filter((i) => i.status === "declined").length;
    const expired = rawInvitations.filter((i) => i.status === "expired").length;

    const answered = rawInvitations.filter((i) => i.response_time_seconds != null);
    const avgLatency =
      answered.length > 0
        ? Math.round(answered.reduce((acc, curr) => acc + curr.response_time_seconds, 0) / answered.length)
        : 0;

    const acceptRate = total > 0 ? Math.round((accepted / total) * 100) : 0;

    return { total, pending, accepted, declined, expired, avgLatency, acceptRate };
  }, [rawInvitations]);

  const handleConfirmResend = (reason) => {
    if (!resendingInvitation) return;
    resendMutation.mutate(resendingInvitation.id, {
      onSettled: () => setResendingInvitation(null),
    });
  };

  const columns = [
    {
      key: "job_code",
      header: "Job Code & Trade",
      sortable: true,
      render: (val, item) => (
        <div className="space-y-1">
          <Link
            to={`/jobs/${item.job_id}`}
            className="font-mono font-bold text-sm text-brand-400 hover:text-brand-300 hover:underline flex items-center gap-1 group"
          >
            <span>{val}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
          <div className="text-xs text-slate-200 font-medium line-clamp-1 max-w-xs">{item.job_title}</div>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
            {item.category || "General"}
          </span>
        </div>
      ),
    },
    {
      key: "worker_name",
      header: "Dispatched Worker",
      sortable: true,
      render: (val, item) => (
        <div className="flex items-center gap-3">
          <Avatar
            src={item.worker_avatar}
            name={val}
            size="md"
            className="ring-1 ring-slate-700"
          />
          <div>
            <div className="text-xs font-semibold text-white flex items-center gap-1.5">
              <span>{val}</span>
              {item.worker_rating && (
                <span className="text-[10px] text-amber-400 font-bold bg-amber-400/10 px-1 rounded">
                  ★ {item.worker_rating}
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">{item.worker_phone}</div>
            <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5">
              <span className="text-indigo-400 font-medium">{item.match_score || 90}% Match</span>
              <span>•</span>
              <span>{item.distance_km || 2.0} km away</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "sent_at",
      header: "Dispatched At",
      sortable: true,
      render: (val) => (
        <div className="text-xs">
          <div className="text-slate-300 font-mono">{formatDateTime(val)}</div>
          <div className="text-[10px] text-slate-500">Auto algorithm match</div>
        </div>
      ),
    },
    {
      key: "expires_at",
      header: "SLA Window / Expiry",
      render: (val, item) => (
        <ExpiryCountdown
          expiresAt={val}
          status={item.status}
          onExpire={() => {
            // Timer expired triggers UI update
          }}
        />
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (val) => <StatusChip status={val} type="invitation" />,
    },
    {
      key: "response_time_seconds",
      header: "Response Latency",
      sortable: true,
      render: (val, item) => {
        if (item.status === "pending") {
          return (
            <div className="flex items-center gap-1.5 text-xs text-blue-400">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
              <span>Awaiting reply...</span>
            </div>
          );
        }
        if (val == null) {
          return <span className="text-xs text-slate-500 font-mono">—</span>;
        }
        return (
          <div className="font-mono text-xs">
            <span
              className={`font-bold ${
                val <= 60 ? "text-emerald-400" : val <= 120 ? "text-amber-400" : "text-rose-400"
              }`}
            >
              {val}s
            </span>
            <span className="text-[10px] text-slate-500 ml-1">elapsed</span>
          </div>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (_, item) => (
        <Button
          variant="outline"
          size="xs"
          onClick={() => setResendingInvitation(item)}
          disabled={resendMutation.isPending && resendingInvitation?.id === item.id}
          className="border-slate-700 hover:border-brand-500/50 hover:bg-brand-500/10 hover:text-brand-300 transition-colors"
          leftIcon={<RotateCcw className="w-3 h-3" />}
        >
          Resend
        </Button>
      ),
    },
  ];

  const statusOptions = [
    { key: "ALL", label: "All Dispatches", count: metrics.total },
    { key: "pending", label: "Pending Response", count: metrics.pending },
    { key: "accepted", label: "Accepted", count: metrics.accepted },
    { key: "declined", label: "Declined", count: metrics.declined },
    { key: "expired", label: "Expired", count: metrics.expired },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span>Matching Engine Dispatches</span>
            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-brand-500/20 text-brand-400 border border-brand-500/30 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              Live SLA Monitor
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Realtime tracking of automated worker dispatch broadcasts, response latency, and countdown SLA windows.
          </p>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Total Broadcasts</div>
            <div className="text-2xl font-black text-white mt-1 font-mono">{metrics.total}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Top-5 algorithmic match</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Send className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Pending SLA Timer</div>
            <div className="text-2xl font-black text-blue-400 mt-1 font-mono flex items-center gap-2">
              <span>{metrics.pending}</span>
              {metrics.pending > 0 && <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Active ticking countdowns</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Timer className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Acceptance Rate</div>
            <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">{metrics.acceptRate}%</div>
            <div className="text-[10px] text-slate-500 mt-0.5">{metrics.accepted} accepted jobs</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Avg Response Time</div>
            <div className="text-2xl font-black text-amber-400 mt-1 font-mono">{metrics.avgLatency}s</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Worker reply latency</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Tabs / Status Chips */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {statusOptions.map((opt) => {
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

        <div className="flex items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs bg-slate-900 border border-slate-800 text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500"
          >
            <option value="ALL">All Categories</option>
            <option value="Electrical">Electrical</option>
            <option value="Plumbing">Plumbing</option>
            <option value="Carpentry">Carpentry</option>
            <option value="HVAC / AC">HVAC / AC</option>
            <option value="Masonry & Tiling">Masonry & Tiling</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={rawInvitations}
        loading={isLoading}
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search by job code, worker name, or phone..."
        emptyState={{
          title: "No dispatched invitations match query",
          description: "Try adjusting your status or category filters above.",
        }}
      />

      {/* Resend Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(resendingInvitation)}
        onClose={() => setResendingInvitation(null)}
        onConfirm={handleConfirmResend}
        title="Resend Job Invitation Dispatch"
        description={
          resendingInvitation
            ? `Are you sure you want to resend invitation for ${resendingInvitation.job_code} to ${resendingInvitation.worker_name}? This will reset the SLA countdown to 180 seconds and send an immediate push notification to the technician's mobile app.`
            : ""
        }
        confirmText="Resend Invitation (Reset 180s SLA)"
        confirmVariant="primary"
        requireReason={true}
        reasonPlaceholder="Mandatory reason for extending or re-dispatching this invitation..."
        isLoading={resendMutation.isPending}
      />
    </div>
  );
}

export default InvitationsPage;
