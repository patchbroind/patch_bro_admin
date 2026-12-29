import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  CreditCard,
  Banknote,
  DollarSign,
  Filter,
  Download,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
  Sparkles,
  Layers,
  Copy,
  Check,
  Calendar,
  Eye,
  FileSpreadsheet,
} from "lucide-react";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { DataTable } from "@/components/data/DataTable";
import { Button } from "@/components/ui/Button";
import { StatusChip } from "@/components/ui/StatusChip";
import { PaymentMethodBadge } from "../components/PaymentMethodBadge";
import { PaymentReconciliationView } from "../components/PaymentReconciliationView";
import { usePayments, usePaymentReconciliation } from "../hooks/usePayments";
import { exportToCsv } from "@/lib/exports";
import { toast } from "sonner";

export function PaymentsPage() {
  const [activeTab, setActiveTab] = useState("ledger"); // "ledger" | "reconciliation"
  const [selectedMethod, setSelectedMethod] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const filters = useMemo(
    () => ({
      method: selectedMethod,
      status: selectedStatus,
      search: searchQuery,
    }),
    [selectedMethod, selectedStatus, searchQuery]
  );

  const { data: payments = [], isLoading } = usePayments(filters);
  const { data: reconciliationData, isLoading: isReconLoading } = usePaymentReconciliation();

  const handleCopyId = (id) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Totals calculations across filtered payments
  const totals = useMemo(() => {
    const totalRecords = payments.length;
    const grossAmount = payments.reduce((acc, p) => acc + (p.job_amount || 0), 0);
    const platformFee = payments.reduce((acc, p) => acc + (p.platform_fee || 0), 0);
    const workerPayout = payments.reduce((acc, p) => acc + (p.worker_payout || 0), 0);

    const cashPayments = payments.filter((p) => p.method === "CASH");
    const onlinePayments = payments.filter((p) => p.method === "ONLINE_RAZORPAY");

    const cashVolume = cashPayments.reduce((acc, p) => acc + (p.job_amount || 0), 0);
    const onlineVolume = onlinePayments.reduce((acc, p) => acc + (p.job_amount || 0), 0);

    return {
      totalRecords,
      grossAmount,
      platformFee,
      workerPayout,
      cashCount: cashPayments.length,
      cashVolume,
      onlineCount: onlinePayments.length,
      onlineVolume,
    };
  }, [payments]);

  const handleExportCsv = () => {
    if (!payments || payments.length === 0) {
      toast.error("No payment records available to export.");
      return;
    }

    const exportCols = [
      { header: "Payment ID", accessor: "id" },
      { header: "Job Code", accessor: "job_code" },
      { header: "Job Title", accessor: "job_title" },
      { header: "Employer Name", accessor: "employer_name" },
      { header: "Worker Name", accessor: "worker_name" },
      { header: "Payment Method", accessor: "method" },
      { header: "Job Amount (INR)", accessor: "job_amount" },
      { header: "Platform Fee 15% (INR)", accessor: "platform_fee" },
      { header: "Worker Net Payout (INR)", accessor: "worker_payout" },
      { header: "Gateway ID", accessor: (p) => p.gateway_payment_id || "N/A" },
      { header: "Payment Status", accessor: "status" },
      { header: "Created At", accessor: "created_at" },
    ];

    exportToCsv(payments, "patchbro_payments", exportCols);
    toast.success("Payments ledger exported to CSV.");
  };

  const columns = [
    {
      key: "job_code",
      header: "Job Code & Title",
      sortable: true,
      render: (val, row) => (
        <div className="space-y-1">
          <Link
            to={`/jobs/${row.job_id || val}`}
            className="font-mono font-bold text-sm text-brand-400 hover:text-brand-300 hover:underline flex items-center gap-1 group"
          >
            <span>{val}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
          <div className="text-xs text-slate-200 font-medium line-clamp-1 max-w-[200px]">{row.job_title}</div>
          <span className="font-mono text-[10px] text-slate-500">Ref: {row.id}</span>
        </div>
      ),
    },
    {
      key: "employer_name",
      header: "Customer",
      sortable: true,
      render: (val, row) => (
        <div>
          <div className="text-xs font-semibold text-white">{val}</div>
          <div className="text-[10px] text-slate-400 font-mono">{row.employer_phone}</div>
        </div>
      ),
    },
    {
      key: "worker_name",
      header: "Technician",
      sortable: true,
      render: (val, row) => (
        <div>
          <div className="text-xs font-semibold text-emerald-300">{val}</div>
          <div className="text-[10px] text-slate-400 font-mono">{row.worker_phone}</div>
        </div>
      ),
    },
    {
      key: "method",
      header: "Method",
      sortable: true,
      render: (val) => <PaymentMethodBadge method={val} />,
    },
    {
      key: "job_amount",
      header: "Job Amount",
      sortable: true,
      align: "right",
      render: (val) => (
        <span className="font-mono font-bold text-sm text-white">
          <CurrencyDisplay amount={val} />
        </span>
      ),
    },
    {
      key: "platform_fee",
      header: "Platform Fee (15%)",
      sortable: true,
      align: "right",
      render: (val) => (
        <span className="font-mono text-xs font-semibold text-amber-400">
          <CurrencyDisplay amount={val} />
        </span>
      ),
    },
    {
      key: "worker_payout",
      header: "Worker Net",
      sortable: true,
      align: "right",
      render: (val) => (
        <span className="font-mono font-bold text-xs text-emerald-400">
          <CurrencyDisplay amount={val} />
        </span>
      ),
    },
    {
      key: "gateway_payment_id",
      header: "Razorpay / Gateway ID",
      render: (val) => {
        if (!val || val.startsWith("CASH")) {
          return (
            <span className="text-[11px] text-slate-400 font-mono bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
              Cash Direct
            </span>
          );
        }

        return (
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-indigo-300 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-800/50 max-w-[150px] truncate">
            <span className="truncate">{val}</span>
            <button
              onClick={() => handleCopyId(val)}
              className="text-slate-400 hover:text-white shrink-0 ml-auto"
              title="Copy Gateway ID"
            >
              {copiedId === val ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            </button>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (val) => <StatusChip status={val} type="payment" />,
    },
    {
      key: "created_at",
      header: "Date",
      sortable: true,
      render: (val) => (
        <div className="text-xs">
          <div className="text-slate-300 font-mono">{formatDateTime(val)}</div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span>Marketplace Payments & Settlement</span>
            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5" />
              15% Platform Take-Rate
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Cash-in-hand commissions, Razorpay online escrow holds, and automated ledger reconciliation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            className="border-slate-700 hover:border-brand-500/50 text-slate-200"
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab("ledger")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "ledger"
              ? "border-brand-500 text-brand-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Transactions Ledger</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-400">
            {payments.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("reconciliation")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "reconciliation"
              ? "border-brand-500 text-brand-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Reconciliation & Discrepancies</span>
          {reconciliationData?.discrepancy_count > 0 && (
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-mono">
              {reconciliationData.discrepancy_count} Flagged
            </span>
          )}
        </button>
      </div>

      {activeTab === "reconciliation" ? (
        <PaymentReconciliationView
          reconciliationData={reconciliationData}
          isLoading={isReconLoading}
        />
      ) : (
        <>
          {/* KPI Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Gross GMV Volume</div>
                <div className="text-2xl font-black text-white mt-1 font-mono">
                  <CurrencyDisplay amount={totals.grossAmount} />
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{totals.totalRecords} transactions</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Platform Take (15%)</div>
                <div className="text-2xl font-black text-amber-400 mt-1 font-mono">
                  <CurrencyDisplay amount={totals.platformFee} />
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Retained commission</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Worker Net Payouts</div>
                <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">
                  <CurrencyDisplay amount={totals.workerPayout} />
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">85% technician share</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Banknote className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Settlement Split</div>
                <div className="text-xs font-mono text-white mt-1.5 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Online:</span>
                    <span className="text-blue-400 font-bold"><CurrencyDisplay amount={totals.onlineVolume} /></span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Cash:</span>
                    <span className="text-emerald-400 font-bold"><CurrencyDisplay amount={totals.cashVolume} /></span>
                  </div>
                </div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <CreditCard className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            {/* Method Filter */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setSelectedMethod("ALL")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedMethod === "ALL"
                    ? "bg-brand-500 text-white shadow-md shadow-brand-500/25"
                    : "bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
                }`}
              >
                All Methods
              </button>
              <button
                onClick={() => setSelectedMethod("ONLINE_RAZORPAY")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedMethod === "ONLINE_RAZORPAY"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                    : "bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Online Razorpay</span>
              </button>
              <button
                onClick={() => setSelectedMethod("CASH")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedMethod === "CASH"
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
                    : "bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
                }`}
              >
                <Banknote className="w-3.5 h-3.5" />
                <span>Cash on Site</span>
              </button>
            </div>

            {/* Status Dropdown */}
            <div className="flex items-center gap-2">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="text-xs bg-slate-900 border border-slate-800 text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500"
              >
                <option value="ALL">All Statuses</option>
                <option value="HELD_ESCROW">Held Escrow</option>
                <option value="RELEASED">Released</option>
                <option value="PENDING">Pending Settlement</option>
                <option value="REFUNDED">Refunded</option>
              </select>
            </div>
          </div>

          {/* DataTable */}
          <DataTable
            columns={columns}
            data={payments}
            loading={isLoading}
            search={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search by job code, customer, technician, or Razorpay ID..."
            emptyState={{
              title: "No payment records match filters",
              description: "Try clearing or broadening your search and method filters.",
            }}
          />

          {/* Totals Footer */}
          <div className="rounded-xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-4 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 shrink-0">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <span>Active Selection Aggregate Totals</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded font-mono bg-slate-800 text-slate-400">
                      {totals.totalRecords} Rows Filtered
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Realtime financial sum across all matching transaction records.
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs">
                <div>
                  <span className="text-slate-400 text-[11px] block">Gross Job Volume:</span>
                  <span className="font-mono font-bold text-white text-sm">
                    <CurrencyDisplay amount={totals.grossAmount} />
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Platform Fee (15%):</span>
                  <span className="font-mono font-bold text-amber-400 text-sm">
                    <CurrencyDisplay amount={totals.platformFee} />
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Technician Net Payout:</span>
                  <span className="font-mono font-bold text-emerald-400 text-sm">
                    <CurrencyDisplay amount={totals.workerPayout} />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default PaymentsPage;
