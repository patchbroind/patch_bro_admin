import React, { useState, useMemo } from "react";
import {
  CreditCard,
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  CheckSquare,
  Square,
  History,
  ShieldCheck,
  Send,
  Eye,
  Info,
} from "lucide-react";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { DataTable } from "@/components/data/DataTable";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { WithdrawalHoldingBadge } from "../components/WithdrawalHoldingBadge";
import { WorkerBankDetailsModal } from "../components/WorkerBankDetailsModal";
import { WithdrawalStatusHistoryModal } from "../components/WithdrawalStatusHistoryModal";
import {
  useWithdrawals,
  useApproveWithdrawal,
  useRejectWithdrawal,
  useBulkApproveWithdrawals,
} from "../hooks/useWithdrawals";
import { formatDateTime } from "@/lib/formatters";
import { exportToCsv } from "@/lib/exports";
import { toast } from "sonner";

export function WithdrawalsPage() {
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Modal targets
  const [inspectBankTarget, setInspectBankTarget] = useState(null);
  const [inspectHistoryTarget, setInspectHistoryTarget] = useState(null);
  const [singleApproveTarget, setSingleApproveTarget] = useState(null);
  const [singleRejectTarget, setSingleRejectTarget] = useState(null);
  const [isBulkApproveOpen, setIsBulkApproveOpen] = useState(false);

  const filters = useMemo(
    () => ({
      status: selectedStatus,
      search: searchQuery,
    }),
    [selectedStatus, searchQuery]
  );

  const { data: withdrawals = [], isLoading } = useWithdrawals(filters);

  const approveMutation = useApproveWithdrawal();
  const rejectMutation = useRejectWithdrawal();
  const bulkApproveMutation = useBulkApproveWithdrawals();

  // Compute metrics
  const metrics = useMemo(() => {
    const totalCount = withdrawals.length;
    const pendingList = withdrawals.filter((w) => w.status === "PENDING");
    const pendingCount = pendingList.length;
    const clearedPendingList = pendingList.filter((w) => w.holding_cleared);
    const clearedCount = clearedPendingList.length;

    const approvedList = withdrawals.filter((w) => w.status === "APPROVED");
    const approvedTotal = approvedList.reduce((acc, w) => acc + (w.amount || 0), 0);
    const pendingTotal = pendingList.reduce((acc, w) => acc + (w.amount || 0), 0);

    return {
      totalCount,
      pendingCount,
      clearedCount,
      pendingTotal,
      approvedTotal,
    };
  }, [withdrawals]);

  // Bulk selection handlers
  const pendingEligible = useMemo(
    () => withdrawals.filter((w) => w.status === "PENDING" && w.holding_cleared),
    [withdrawals]
  );

  const isAllSelected =
    pendingEligible.length > 0 &&
    pendingEligible.every((w) => selectedIds.has(w.id));

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pendingEligible.map((w) => w.id)));
    }
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Approval confirmations
  const handleConfirmSingleApprove = async (reason) => {
    if (!singleApproveTarget) return;
    await approveMutation.mutateAsync({
      id: singleApproveTarget.id,
      reason,
    });
    setSingleApproveTarget(null);
  };

  const handleConfirmSingleReject = async (reason) => {
    if (!singleRejectTarget) return;
    await rejectMutation.mutateAsync({
      id: singleRejectTarget.id,
      reason,
    });
    setSingleRejectTarget(null);
  };

  const handleConfirmBulkApprove = async (reason) => {
    const ids = Array.from(selectedIds);
    await bulkApproveMutation.mutateAsync({
      ids,
      reason,
    });
    setSelectedIds(new Set());
    setIsBulkApproveOpen(false);
  };

  // Payout Batch Export (RazorpayX format)
  const handleExportBatch = () => {
    const targetWithdrawals = withdrawals.filter(
      (w) => w.status === "APPROVED" || selectedIds.has(w.id)
    );

    if (targetWithdrawals.length === 0) {
      toast.error("No approved payouts or selected rows to export.");
      return;
    }

    const exportCols = [
      { header: "Payout ID", accessor: (w) => w.razorpay_payout_id || `POUT_${w.id}` },
      { header: "Beneficiary Name", accessor: (w) => w.bank_account?.account_holder || w.worker_name || "N/A" },
      { header: "Bank Account Number", accessor: (w) => w.bank_account?.account_number || "" },
      { header: "IFSC Code", accessor: (w) => w.bank_account?.ifsc || "" },
      { header: "UPI ID", accessor: (w) => w.bank_account?.upi_id || "" },
      { header: "Amount", accessor: "amount" },
      { header: "Currency", accessor: () => "INR" },
      { header: "Payment Mode", accessor: () => "IMPS" },
      { header: "Internal Reference", accessor: "id" },
    ];

    exportToCsv(targetWithdrawals, "razorpay_payouts_batch", exportCols);
    toast.success(`Exported ${targetWithdrawals.length} payout records.`);
  };

  const columns = [
    {
      key: "select",
      header: (
        <button
          onClick={handleToggleSelectAll}
          className="text-slate-400 hover:text-white"
          title="Select all eligible cleared requests"
        >
          {isAllSelected ? (
            <CheckSquare className="w-4 h-4 text-brand-400" />
          ) : (
            <Square className="w-4 h-4 text-slate-500" />
          )}
        </button>
      ),
      width: "40px",
      render: (_, row) => {
        if (row.status !== "PENDING" || !row.holding_cleared) {
          return <Square className="w-4 h-4 text-slate-700 opacity-40 cursor-not-allowed" />;
        }
        const isChecked = selectedIds.has(row.id);
        return (
          <button onClick={() => handleToggleRow(row.id)} className="text-slate-400 hover:text-white">
            {isChecked ? (
              <CheckSquare className="w-4 h-4 text-brand-400" />
            ) : (
              <Square className="w-4 h-4 text-slate-500" />
            )}
          </button>
        );
      },
    },
    {
      key: "id",
      header: "Request ID",
      sortable: true,
      render: (val) => <span className="font-mono text-xs font-bold text-brand-400">{val}</span>,
    },
    {
      key: "worker_name",
      header: "Technician",
      sortable: true,
      render: (val, row) => (
        <div>
          <div className="text-xs font-semibold text-white">{val}</div>
          <div className="text-[10px] text-slate-400 font-mono">{row.worker_phone}</div>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Payout Amount",
      sortable: true,
      align: "right",
      render: (val) => (
        <span className="font-mono font-bold text-sm text-white">
          <CurrencyDisplay amount={val} />
        </span>
      ),
    },
    {
      key: "bank_account",
      header: "Bank & UPI Details",
      render: (bank, row) => (
        <div className="flex items-center gap-2">
          <div className="text-xs">
            <div className="text-slate-200 font-medium">{bank?.bank_name || "Bank Transfer"}</div>
            <div className="text-[10px] text-slate-400 font-mono">
              {bank?.ifsc} • {bank?.account_number || bank?.upi_id}
            </div>
          </div>
          <button
            onClick={() => setInspectBankTarget(row)}
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            title="Inspect Bank Account"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
    {
      key: "holding_cleared",
      header: "2-Day Holding Check",
      render: (cleared, row) => (
        <WithdrawalHoldingBadge
          holdingCleared={cleared}
          remainingSeconds={row.holding_remaining_seconds}
          status={row.status}
        />
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (val) => {
        let badgeClass = "bg-slate-800 text-slate-400 border-slate-700";
        if (val === "APPROVED") badgeClass = "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
        else if (val === "PENDING") badgeClass = "bg-amber-500/15 text-amber-400 border-amber-500/30";
        else if (val === "REJECTED") badgeClass = "bg-rose-500/15 text-rose-400 border-rose-500/30";

        return (
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}`}>
            {val}
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => setInspectHistoryTarget(row)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            title="View Request Timeline & History"
          >
            <History className="w-3.5 h-3.5" />
          </button>

          {row.status === "PENDING" && (
            <>
              <Button
                variant="primary"
                size="xs"
                onClick={() => setSingleApproveTarget(row)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                Approve
              </Button>
              <Button
                variant="outline"
                size="xs"
                onClick={() => setSingleRejectTarget(row)}
                className="border-slate-700 hover:border-rose-500/40 text-rose-400 hover:bg-rose-950/20"
              >
                Reject
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span>Technician Withdrawal Approvals</span>
            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              2-Day Anti-Fraud Rule
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review RazorpayX online payout requests subject to mandatory 2-business-day dispute latency holding.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsBulkApproveOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20"
              leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
            >
              Bulk Approve ({selectedIds.size})
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportBatch}
            className="border-slate-700 hover:border-brand-500/50 text-slate-200"
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export Payout Batch
          </Button>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Pending Requests</div>
            <div className="text-2xl font-black text-amber-400 mt-1 font-mono flex items-center gap-2">
              <span>{metrics.pendingCount}</span>
              {metrics.pendingCount > 0 && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              Value: <CurrencyDisplay amount={metrics.pendingTotal} />
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Holding Cleared</div>
            <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">{metrics.clearedCount}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Ready for instant release</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Total Disbursed</div>
            <div className="text-2xl font-black text-white mt-1 font-mono">
              <CurrencyDisplay amount={metrics.approvedTotal} />
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Paid via RazorpayX</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Holding SLA Rule</div>
            <div className="text-2xl font-black text-blue-400 mt-1 font-mono">48 Hours</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Mandatory cooling-off</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-1.5">
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((st) => {
            const isSelected = selectedStatus === st;
            return (
              <button
                key={st}
                onClick={() => setSelectedStatus(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isSelected
                    ? "bg-brand-500 text-white shadow-md shadow-brand-500/25"
                    : "bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
                }`}
              >
                {st === "ALL" ? "All Requests" : st}
              </button>
            );
          })}
        </div>
      </div>

      {/* DataTable */}
      <DataTable
        columns={columns}
        data={withdrawals}
        loading={isLoading}
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search withdrawals by ID, technician, or bank account..."
        emptyState={{
          title: "No withdrawal requests found",
          description: "Try adjusting your filter criteria.",
        }}
      />

      {/* Single Approve Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(singleApproveTarget)}
        onClose={() => setSingleApproveTarget(null)}
        onConfirm={handleConfirmSingleApprove}
        title="Approve Withdrawal Payout (RPC)"
        description={
          singleApproveTarget
            ? `Approving payout of ₹${singleApproveTarget.amount} to ${singleApproveTarget.worker_name}. This will trigger a RazorpayX transfer and deduct held funds from the technician's wallet.`
            : ""
        }
        confirmText="Confirm & Dispatch Payout"
        confirmVariant="primary"
        requireReason={true}
        reasonPlaceholder="Mandatory compliance note for approving this withdrawal..."
        isLoading={approveMutation.isPending}
      />

      {/* Single Reject Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(singleRejectTarget)}
        onClose={() => setSingleRejectTarget(null)}
        onConfirm={handleConfirmSingleReject}
        title="Reject Withdrawal Request (RPC)"
        description={
          singleRejectTarget
            ? `Rejecting payout of ₹${singleRejectTarget.amount} for ${singleRejectTarget.worker_name}. The held funds will be immediately released back into the technician's available wallet balance.`
            : ""
        }
        confirmText="Reject & Refund Funds"
        confirmVariant="danger"
        requireReason={true}
        reasonPlaceholder="Mandatory reason for rejection (visible in technician app)..."
        isLoading={rejectMutation.isPending}
      />

      {/* Bulk Approve Confirm Dialog */}
      <ConfirmDialog
        isOpen={isBulkApproveOpen}
        onClose={() => setIsBulkApproveOpen(false)}
        onConfirm={handleConfirmBulkApprove}
        title="Bulk Approve Withdrawal Payouts (RPC)"
        description={`You have selected ${selectedIds.size} holding-cleared withdrawal requests for batch approval. All selected payouts will be queued for RazorpayX processing.`}
        confirmText={`Confirm Batch Payout (${selectedIds.size} Requests)`}
        confirmVariant="primary"
        requireReason={true}
        reasonPlaceholder="Mandatory batch compliance note for bulk approval..."
        isLoading={bulkApproveMutation.isPending}
      />

      {/* Inspect Bank Details Modal */}
      <WorkerBankDetailsModal
        isOpen={Boolean(inspectBankTarget)}
        onClose={() => setInspectBankTarget(null)}
        withdrawal={inspectBankTarget}
      />

      {/* Status History Modal */}
      <WithdrawalStatusHistoryModal
        isOpen={Boolean(inspectHistoryTarget)}
        onClose={() => setInspectHistoryTarget(null)}
        withdrawal={inspectHistoryTarget}
      />
    </div>
  );
}

export default WithdrawalsPage;
