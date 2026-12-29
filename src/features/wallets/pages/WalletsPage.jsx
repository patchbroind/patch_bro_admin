import React, { useState, useMemo } from "react";
import {
  Wallet,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  Eye,
  Unlock,
  Sliders,
  Sparkles,
  History,
  Layers,
  AlertCircle,
  PlusCircle,
  HelpCircle,
} from "lucide-react";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { DataTable } from "@/components/data/DataTable";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { WalletOverdraftBanner } from "../components/WalletOverdraftBanner";
import { WalletLedgerDrawer } from "../components/WalletLedgerDrawer";
import { NegativeWatchlist } from "../components/NegativeWatchlist";
import { WalletBlockHistory } from "../components/WalletBlockHistory";
import { AdjustWalletModal } from "../components/AdjustWalletModal";
import {
  useWallets,
  useNegativeWatchlist,
  useWalletBlocksHistory,
  useUnblockWallet,
  useAdjustWallet,
} from "../hooks/useWallets";
import { useAuthStore } from "@/store";

export function WalletsPage() {
  const [activeTab, setActiveTab] = useState("wallets"); // "wallets" | "watchlist" | "history"
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Drawer / Modals state
  const [drawerWorker, setDrawerWorker] = useState(null);
  const [unblockTarget, setUnblockTarget] = useState(null);
  const [adjustTarget, setAdjustTarget] = useState(null);

  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === "super_admin";

  const filters = useMemo(
    () => ({
      status: statusFilter,
      search: searchQuery,
    }),
    [statusFilter, searchQuery]
  );

  const { data: wallets = [], isLoading: isWalletsLoading } = useWallets(filters);
  const { data: watchlist = [], isLoading: isWatchlistLoading } = useNegativeWatchlist();
  const { data: blockHistory = [], isLoading: isHistoryLoading } = useWalletBlocksHistory();

  const unblockMutation = useUnblockWallet();
  const adjustMutation = useAdjustWallet();

  // Aggregate metrics
  const metrics = useMemo(() => {
    const totalCount = wallets.length;
    const totalBalance = wallets.reduce((acc, w) => acc + (w.wallet?.balance || 0), 0);
    const totalHeld = wallets.reduce((acc, w) => acc + (w.wallet?.held_balance || 0), 0);

    const negativeWallets = wallets.filter((w) => (w.wallet?.balance || 0) < 0);
    const negativeExposure = negativeWallets.reduce(
      (acc, w) => acc + Math.abs(w.wallet?.balance || 0),
      0
    );

    const blockedCount = wallets.filter(
      (w) => w.wallet?.is_blocked || (w.wallet?.balance || 0) <= -1000
    ).length;

    return {
      totalCount,
      totalBalance,
      totalHeld,
      negativeCount: negativeWallets.length,
      negativeExposure,
      blockedCount,
    };
  }, [wallets]);

  const handleConfirmUnblock = async (reason) => {
    if (!unblockTarget) return;
    await unblockMutation.mutateAsync({
      walletId: unblockTarget.wallet?.id,
      reason,
    });
    setUnblockTarget(null);
  };

  const handleConfirmAdjust = async ({ workerId, amount, type, reason }) => {
    await adjustMutation.mutateAsync({
      workerId,
      amount,
      type,
      reason,
    });
    setAdjustTarget(null);
  };

  const columns = [
    {
      key: "worker_name",
      header: "Technician & Contact",
      sortable: true,
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <Avatar
            src={row.worker_avatar}
            name={val}
            size="md"
            className="ring-1 ring-slate-700 font-bold"
          />
          <div>
            <div className="text-xs font-semibold text-white">{val}</div>
            <div className="text-[11px] text-slate-400 font-mono">{row.worker_phone}</div>
            <div className="text-[10px] text-slate-500 font-mono">ID: {row.wallet?.id}</div>
          </div>
        </div>
      ),
    },
    {
      key: "balance",
      header: "Available Balance",
      sortable: true,
      align: "right",
      render: (_, row) => {
        const bal = row.wallet?.balance || 0;
        const isNeg = bal < 0;
        return (
          <div className="text-right">
            <div
              className={`font-mono font-bold text-sm ${
                isNeg ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              <CurrencyDisplay amount={bal} />
            </div>
            {isNeg && (
              <span className="text-[10px] font-mono text-rose-300/80">
                Overdrawn Float
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "held_balance",
      header: "Held in Escrow",
      sortable: true,
      align: "right",
      render: (_, row) => (
        <div className="text-right font-mono text-xs text-amber-400 font-semibold">
          <CurrencyDisplay amount={row.wallet?.held_balance || 0} />
        </div>
      ),
    },
    {
      key: "threshold_proximity",
      header: "Overdraft Limit Proximity (-₹1,000)",
      render: (_, row) => {
        const bal = row.wallet?.balance || 0;
        if (bal >= 0) {
          return (
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Positive balance</span>
            </div>
          );
        }

        const pct = row.proximity_percent || 0;
        const isBreached = bal <= -1000 || row.wallet?.is_blocked;

        return (
          <div className="space-y-1 max-w-[180px]">
            <div className="flex items-center justify-between text-[10px] font-mono">
              <span className="text-slate-400">{pct}% threshold</span>
              <span className={isBreached ? "text-rose-400 font-bold" : "text-amber-400"}>
                {isBreached ? "BREACHED" : `₹${row.headroom} rem`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  isBreached
                    ? "bg-rose-500"
                    : pct >= 80
                    ? "bg-rose-400"
                    : "bg-amber-400"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (val, row) => {
        if (row.wallet?.is_blocked || (row.wallet?.balance || 0) <= -1000) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
              <ShieldAlert className="w-3 h-3" />
              BLOCKED (&lt; -₹1,000)
            </span>
          );
        }

        if ((row.wallet?.balance || 0) < 0) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-950 text-amber-300 border border-amber-800">
              Warning Float
            </span>
          );
        }

        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800">
            Healthy
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (_, row) => {
        const isBlocked = row.wallet?.is_blocked || (row.wallet?.balance || 0) <= -1000;
        return (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              variant="outline"
              size="xs"
              onClick={() => setDrawerWorker(row)}
              className="border-slate-700 hover:border-brand-500/50 hover:text-brand-300"
              leftIcon={<Eye className="w-3 h-3" />}
            >
              Ledger
            </Button>

            {isBlocked && (
              <Button
                variant="warning"
                size="xs"
                onClick={() => setUnblockTarget(row)}
                className="bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 border border-rose-600/40"
                leftIcon={<Unlock className="w-3 h-3" />}
              >
                Unblock
              </Button>
            )}

            {isSuperAdmin && (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setAdjustTarget(row)}
                className="hover:bg-purple-950/30 text-purple-400 hover:text-purple-300"
                title="Super Admin Double-Entry Adjustment"
              >
                <Sliders className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span>Technician Float & Wallets</span>
            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center gap-1">
              <Wallet className="w-3.5 h-3.5" />
              Overdraft Governance
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Server-side ledger enforcing automated blocking at -₹1,000 threshold on cash job commission float.
          </p>
        </div>
      </div>

      {/* Overdraft Policy Banner */}
      <WalletOverdraftBanner />

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Total Active Float</div>
            <div className="text-2xl font-black text-white mt-1 font-mono">
              <CurrencyDisplay amount={metrics.totalBalance} />
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">{metrics.totalCount} technician wallets</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Overdraft Exposure</div>
            <div className="text-2xl font-black text-rose-400 mt-1 font-mono">
              <CurrencyDisplay amount={metrics.negativeExposure} />
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">{metrics.negativeCount} overdrawn accounts</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Auto-Blocked Workers</div>
            <div className="text-2xl font-black text-amber-400 mt-1 font-mono flex items-center gap-2">
              <span>{metrics.blockedCount}</span>
              {metrics.blockedCount > 0 && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">&lt; -₹1,000 threshold breach</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Held in Escrow</div>
            <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">
              <CurrencyDisplay amount={metrics.totalHeld} />
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Active job allocations</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab("wallets")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "wallets"
              ? "border-brand-500 text-brand-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>All Worker Wallets</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-400">
            {wallets.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("watchlist")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "watchlist"
              ? "border-brand-500 text-brand-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <TrendingDown className="w-4 h-4" />
          <span>Negative Watchlist (Threshold Proximity)</span>
          {watchlist.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-mono">
              {watchlist.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "history"
              ? "border-brand-500 text-brand-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <History className="w-4 h-4" />
          <span>Block & Unblock History</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "watchlist" ? (
        <NegativeWatchlist
          data={watchlist}
          isLoading={isWatchlistLoading}
          onViewLedger={(w) => setDrawerWorker(w)}
          onUnblock={(w) => setUnblockTarget(w)}
        />
      ) : activeTab === "history" ? (
        <WalletBlockHistory history={blockHistory} isLoading={isHistoryLoading} />
      ) : (
        <div className="space-y-4">
          <DataTable
            columns={columns}
            data={wallets}
            loading={isWalletsLoading}
            search={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search by technician name, phone, or wallet ID..."
            emptyState={{
              title: "No worker wallets match criteria",
              description: "Try adjusting your search query.",
            }}
          />
        </div>
      )}

      {/* Ledger Slide-Over Drawer */}
      <WalletLedgerDrawer
        isOpen={Boolean(drawerWorker)}
        onClose={() => setDrawerWorker(null)}
        worker={drawerWorker}
        onAdjust={isSuperAdmin ? (w) => setAdjustTarget(w) : null}
      />

      {/* Unblock Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(unblockTarget)}
        onClose={() => setUnblockTarget(null)}
        onConfirm={handleConfirmUnblock}
        title="Unblock Technician Wallet (RPC Override)"
        description={
          unblockTarget
            ? `Unblocking wallet for ${unblockTarget.worker_name} (Current Balance: ₹${unblockTarget.wallet?.balance}). Technician will be immediately restored to dispatch matching pool.`
            : ""
        }
        confirmText="Confirm Unblock & Restore"
        confirmVariant="warning"
        requireReason={true}
        reasonPlaceholder="Mandatory compliance justification for overriding negative threshold block..."
        isLoading={unblockMutation.isPending}
      />

      {/* Super Admin Adjust Modal */}
      {isSuperAdmin && (
        <AdjustWalletModal
          isOpen={Boolean(adjustTarget)}
          onClose={() => setAdjustTarget(null)}
          worker={adjustTarget}
          onConfirm={handleConfirmAdjust}
          isLoading={adjustMutation.isPending}
        />
      )}
    </div>
  );
}

export default WalletsPage;
