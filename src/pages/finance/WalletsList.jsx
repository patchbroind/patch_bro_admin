import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/stores/authStore";
import DataTable from "@/components/common/DataTable";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { formatPhoneNumber } from "@/lib/formatters";
import { toast } from "sonner";
import {
  Wallet,
  ShieldAlert,
  ShieldCheck,
  Info,
  Unlock,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function WalletsList() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [onlyBlocked, setOnlyBlocked] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState(null);

  const { data: wallets = [], isLoading } = useQuery({
    queryKey: ["wallets", onlyBlocked],
    queryFn: () => marketplaceApi.getWallets({ only_blocked: onlyBlocked }),
  });

  const unblockMutation = useMutation({
    mutationFn: ({ walletId, reason }) =>
      marketplaceApi.unblockWallet(walletId, reason, user),
    onSuccess: () => {
      queryClient.invalidateQueries(["wallets"]);
      queryClient.invalidateQueries(["dashboard-stats"]);
      setSelectedWallet(null);
      toast.success("Wallet successfully unblocked and audit trail logged!");
    },
    onError: (err) => toast.error(err.message || "Failed to unblock wallet"),
  });

  const columns = [
    {
      header: "Technician / Worker",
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
      header: "Current Balance",
      accessor: "wallet",
      sortable: true,
      align: "right",
      render: (wallet) => (
        <CurrencyDisplay
          amount={wallet.balance}
          colorize
          className="text-sm font-bold font-mono"
        />
      ),
    },
    {
      header: "Held in Escrow",
      accessor: "wallet",
      sortable: true,
      align: "right",
      render: (wallet) => (
        <CurrencyDisplay
          amount={wallet.held_balance}
          className="text-xs font-mono text-slate-400"
        />
      ),
    },
    {
      header: "Governance Status",
      accessor: "negative_breach",
      sortable: true,
      render: (breach, row) => {
        const isBlocked = row.wallet.is_blocked || breach;
        return isBlocked ? (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-950 text-rose-300 border border-rose-800 inline-flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            BLOCKED (&lt; -₹1,000)
          </span>
        ) : row.wallet.balance < 0 ? (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-950/60 text-amber-300 border border-amber-800">
            Negative Float Active
          </span>
        ) : (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-950/60 text-emerald-300 border border-emerald-800">
            Healthy
          </span>
        );
      },
    },
    {
      header: "Block Reason / Cause",
      accessor: "wallet",
      render: (wallet) => (
        <span className="text-xs text-slate-400 line-clamp-1 max-w-xs">
          {wallet.block_reason || "—"}
        </span>
      ),
    },
    {
      header: "Action",
      accessor: "wallet",
      skipExport: true,
      align: "center",
      render: (wallet, row) => {
        const isBlocked = wallet.is_blocked || row.negative_breach;
        return isBlocked ? (
          <button
            onClick={() => setSelectedWallet(row)}
            className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-semibold transition-colors flex items-center gap-1"
            title="Unblock this worker's wallet with audit note"
          >
            <Unlock className="w-3.5 h-3.5" />
            <span>Unblock</span>
          </button>
        ) : (
          <span className="text-xs text-slate-600">—</span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          Wallet Balances & Negative Float Governance
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Server-side wallet ledger with automated negative balance blocking at ₹1,000 threshold.
        </p>
      </div>

      {/* Domain Logic Explainer Banner */}
      <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1 text-slate-300">
          <p className="font-semibold text-white">
            Marketplace Rule: Cash-in-Hand Settlement & Negative Balance Floor
          </p>
          <p className="text-slate-400 leading-relaxed">
            When customer pays in cash, they pay the full job amount directly to the technician. The platform automatically debits 15% platform fee from the worker's wallet. To prevent uncollected commissions, if the worker's balance drops below <strong>-₹1,000</strong>, the matching engine automatically blocks them from receiving new jobs until cleared or administratively unblocked.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setOnlyBlocked(!onlyBlocked)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
            onlyBlocked
              ? "bg-rose-500/20 text-rose-300 border-rose-500/50"
              : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
          }`}
        >
          {onlyBlocked ? "Showing Blocked Wallets" : "Filter: Blocked Wallets Only (&lt; -₹1,000)"}
        </button>
      </div>

      {/* Table */}
      <DataTable
        data={wallets}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search technician wallets by name or phone..."
        searchKeys={["worker_name", "worker_phone"]}
      />

      {/* Unblock Confirm Dialog */}
      {selectedWallet && (
        <ConfirmDialog
          isOpen={Boolean(selectedWallet)}
          onClose={() => setSelectedWallet(null)}
          onConfirm={(reason) =>
            unblockMutation.mutate({
              walletId: selectedWallet.wallet.id,
              reason,
            })
          }
          title="Authorize Emergency Wallet Unblock"
          description={`You are manually overriding the negative threshold block for ${selectedWallet.worker_name} (Current balance: ${selectedWallet.wallet.balance}). Ensure offline commission settlement has been reconciled.`}
          confirmText="Confirm Unblock & Log Audit"
          confirmVariant="warning"
          isLoading={unblockMutation.isPending}
        />
      )}
    </div>
  );
}
