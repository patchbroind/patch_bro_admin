import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/stores/authStore";
import DataTable from "@/components/common/DataTable";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { WithdrawalStatusBadge } from "@/components/common/Badge";
import { formatDateTime, formatPhoneNumber } from "@/lib/formatters";
import { toast } from "sonner";
import {
  ArrowDownToLine,
  CheckCircle,
  XCircle,
  Clock,
  ShieldCheck,
  Building2,
  AlertCircle,
  Info,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function WithdrawalsQueue() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  const { data: withdrawals = [], isLoading } = useQuery({
    queryKey: ["withdrawals", statusFilter],
    queryFn: () => marketplaceApi.getWithdrawals({ status: statusFilter }),
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, reason }) => marketplaceApi.approveWithdrawal(id, reason, user),
    onSuccess: () => {
      queryClient.invalidateQueries(["withdrawals"]);
      queryClient.invalidateQueries(["dashboard-stats"]);
      queryClient.invalidateQueries(["wallets"]);
      setApproveTarget(null);
      toast.success("Withdrawal approved, payout triggered, and audit log recorded!");
    },
    onError: (err) => toast.error(err.message || "Failed to approve withdrawal"),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => marketplaceApi.rejectWithdrawal(id, reason, user),
    onSuccess: () => {
      queryClient.invalidateQueries(["withdrawals"]);
      queryClient.invalidateQueries(["dashboard-stats"]);
      setRejectTarget(null);
      toast.warning("Withdrawal rejected and funds refunded to worker balance.");
    },
    onError: (err) => toast.error(err.message || "Failed to reject withdrawal"),
  });

  const columns = [
    {
      header: "Request ID",
      accessor: "id",
      sortable: true,
      render: (val) => (
        <span className="font-mono text-xs font-bold text-amber-400">{val}</span>
      ),
    },
    {
      header: "Worker",
      accessor: "worker_name",
      sortable: true,
      render: (val, row) => (
        <div>
          <Link
            to={`/workers/${row.worker_id}`}
            className="font-semibold text-white hover:text-amber-400 transition-colors"
          >
            {val}
          </Link>
          <span className="text-[11px] text-slate-400 block font-mono">
            {formatPhoneNumber(row.worker_phone)}
          </span>
        </div>
      ),
    },
    {
      header: "Payout Amount",
      accessor: "amount",
      sortable: true,
      align: "right",
      render: (val) => (
        <CurrencyDisplay amount={val} className="text-sm font-bold text-white font-mono" />
      ),
    },
    {
      header: "Bank / Payout Destination",
      accessor: "bank_account",
      render: (bank) => (
        <div className="text-xs">
          <div className="flex items-center gap-1.5 font-medium text-slate-200">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <span>{bank?.bank_name || "Direct Bank"}</span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono block">
            A/C: {bank?.account_number} • IFSC: {bank?.ifsc}
          </span>
          {bank?.upi_id && (
            <span className="text-[10px] text-amber-400 font-mono block">
              UPI: {bank.upi_id}
            </span>
          )}
        </div>
      ),
    },
    {
      header: "2-Day Holding Check",
      accessor: "holding_cleared",
      sortable: true,
      render: (cleared, row) =>
        cleared ? (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 inline-flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Holding Cleared (2d+)
          </span>
        ) : (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950 text-amber-400 border border-amber-800 inline-flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Holding in Progress
          </span>
        ),
    },
    {
      header: "Status",
      accessor: "status",
      sortable: true,
      render: (val) => <WithdrawalStatusBadge status={val} />,
    },
    {
      header: "Actions",
      accessor: "id",
      skipExport: true,
      align: "center",
      render: (id, row) => {
        if (row.status !== "PENDING") {
          return (
            <span className="text-xs text-slate-500">
              {row.approved_by || "Completed"}
            </span>
          );
        }

        return (
          <div className="flex items-center justify-center gap-1.5">
            <button
              onClick={() => setApproveTarget(row)}
              className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold transition-colors flex items-center gap-1"
              title="Approve and trigger Razorpay payout"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Approve</span>
            </button>
            <button
              onClick={() => setRejectTarget(row)}
              className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-semibold transition-colors flex items-center gap-1"
              title="Reject withdrawal request"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Reject</span>
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          Technician Withdrawal Queue & Approvals
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Review Razorpay online payout requests subject to the mandatory 2 business days holding period.
        </p>
      </div>

      {/* Info Banner */}
      <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1 text-slate-300">
          <p className="font-semibold text-white">
            Settlement Policy: 2 Business Days Holding Rule
          </p>
          <p className="text-slate-400 leading-relaxed">
            Online job earnings are held for 48 hours to protect against chargebacks and post-service disputes. Requests with green "Holding Cleared" badges are ready for immediate disbursement.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {["ALL", "PENDING", "APPROVED", "REJECTED"].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
              statusFilter === st
                ? "bg-amber-500/20 text-amber-300 border-amber-500/50"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
            }`}
          >
            {st === "ALL" ? "All Requests" : st}
          </button>
        ))}
      </div>

      {/* Table */}
      <DataTable
        data={withdrawals}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search withdrawals by worker name or request ID..."
        searchKeys={["id", "worker_name", "worker_phone"]}
      />

      {/* Approve Dialog */}
      {approveTarget && (
        <ConfirmDialog
          isOpen={Boolean(approveTarget)}
          onClose={() => setApproveTarget(null)}
          onConfirm={(reason) =>
            approveMutation.mutate({ id: approveTarget.id, reason })
          }
          title="Approve Withdrawal & Trigger Payout"
          description={`You are approving payout of ${formatCurrency(approveTarget.amount)} to ${approveTarget.worker_name} (${approveTarget.bank_account?.bank_name} • A/C ${approveTarget.bank_account?.account_number}). Razorpay Fund Account will be debited.`}
          confirmText="Authorize Payout & Log Audit"
          confirmVariant="primary"
          isLoading={approveMutation.isPending}
        />
      )}

      {/* Reject Dialog */}
      {rejectTarget && (
        <ConfirmDialog
          isOpen={Boolean(rejectTarget)}
          onClose={() => setRejectTarget(null)}
          onConfirm={(reason) =>
            rejectMutation.mutate({ id: rejectTarget.id, reason })
          }
          title="Reject Withdrawal Request"
          description={`You are rejecting payout of ${formatCurrency(rejectTarget.amount)} for ${rejectTarget.worker_name}. The held funds will be restored to their available wallet balance.`}
          confirmText="Confirm Rejection & Log Audit"
          confirmVariant="danger"
          isLoading={rejectMutation.isPending}
        />
      )}
    </div>
  );
}
