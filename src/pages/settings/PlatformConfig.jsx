import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/stores/authStore";
import { FormField, Input, Toggle } from "@/components/common/FormControls";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { toast } from "sonner";
import {
  Settings,
  Percent,
  Wallet,
  Clock,
  ShieldCheck,
  Save,
  AlertTriangle,
} from "lucide-react";

export default function PlatformConfig() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data: config, isLoading } = useQuery({
    queryKey: ["platform-config"],
    queryFn: () => marketplaceApi.getPlatformConfig(),
  });

  const [formData, setFormData] = useState({
    platform_fee_percent: 15.0,
    negative_balance_threshold: -1000,
    withdrawal_holding_days: 2,
    matching_top_n_workers: 5,
    min_withdrawal_amount: 500,
    max_withdrawal_amount: 50000,
    auto_block_negative_wallets: true,
  });

  useEffect(() => {
    if (config) {
      setFormData(config);
    }
  }, [config]);

  const updateMutation = useMutation({
    mutationFn: (reason) =>
      marketplaceApi.updatePlatformConfig(formData, reason, user),
    onSuccess: () => {
      queryClient.invalidateQueries(["platform-config"]);
      queryClient.invalidateQueries(["dashboard-stats"]);
      setConfirmOpen(false);
      toast.success("Platform parameters updated and immutable audit logged!");
    },
    onError: (err) => toast.error(err.message || "Failed to update configuration"),
  });

  const handleSaveClick = (e) => {
    e.preventDefault();
    setConfirmOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
            SUPER ADMIN GOVERNANCE
          </span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight mt-1">
          Platform Economic Rules & Configuration
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Configure marketplace commission take-rate, worker wallet overdraft thresholds, and Razorpay holding windows.
        </p>
      </div>

      <form onSubmit={handleSaveClick} className="space-y-6">
        {/* Economic Take Rate */}
        <div className="glass-card p-6 border-slate-800 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Percent className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white tracking-tight">
              Marketplace Commission Take Rate
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Platform Fee Percentage (%)"
              helper="Applied uniformly on base quotes + additional work across all trades."
              required
            >
              <Input
                type="number"
                step="0.1"
                min="0"
                max="50"
                value={formData.platform_fee_percent}
                onChange={(e) =>
                  setFormData({ ...formData, platform_fee_percent: parseFloat(e.target.value) })
                }
              />
            </FormField>

            <FormField
              label="Matching Engine Dispatched Workers"
              helper="Number of top-ranked skilled candidates to notify per published job."
              required
            >
              <Input
                type="number"
                min="1"
                max="20"
                value={formData.matching_top_n_workers}
                onChange={(e) =>
                  setFormData({ ...formData, matching_top_n_workers: parseInt(e.target.value, 10) })
                }
              />
            </FormField>
          </div>
        </div>

        {/* Wallet Overdraft & Cash-in-Hand Floor */}
        <div className="glass-card p-6 border-slate-800 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Wallet className="w-4 h-4 text-rose-400" />
            <h3 className="text-sm font-bold text-white tracking-tight">
              Cash-in-Hand Wallet Overdraft Rules
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Negative Balance Auto-Block Threshold (₹)"
              helper="Workers dropping below this negative value are blocked from job dispatch."
              required
            >
              <Input
                type="number"
                step="50"
                max="0"
                value={formData.negative_balance_threshold}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    negative_balance_threshold: parseFloat(e.target.value),
                  })
                }
              />
            </FormField>

            <div className="pt-6">
              <Toggle
                checked={formData.auto_block_negative_wallets}
                onChange={(val) =>
                  setFormData({ ...formData, auto_block_negative_wallets: val })
                }
                label="Auto-Enforce Negative Threshold Block"
                description="Instantly disconnect matching engine invitations when wallet breaches threshold."
              />
            </div>
          </div>
        </div>

        {/* Razorpay Escrow Holding Window */}
        <div className="glass-card p-6 border-slate-800 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Clock className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white tracking-tight">
              Online Razorpay Escrow Holding Periods
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              label="Holding Period (Business Days)"
              helper="Cool-off window before funds can be requested for payout."
              required
            >
              <Input
                type="number"
                min="0"
                max="14"
                value={formData.withdrawal_holding_days}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    withdrawal_holding_days: parseInt(e.target.value, 10),
                  })
                }
              />
            </FormField>

            <FormField
              label="Min Single Withdrawal (₹)"
              required
            >
              <Input
                type="number"
                min="100"
                value={formData.min_withdrawal_amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    min_withdrawal_amount: parseFloat(e.target.value),
                  })
                }
              />
            </FormField>

            <FormField
              label="Max Single Withdrawal (₹)"
              required
            >
              <Input
                type="number"
                min="1000"
                value={formData.max_withdrawal_amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    max_withdrawal_amount: parseFloat(e.target.value),
                  })
                }
              />
            </FormField>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Platform Parameters</span>
          </button>
        </div>
      </form>

      {/* Confirmation Dialog requiring audit reason */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={(reason) => updateMutation.mutate(reason)}
        title="Confirm Platform Parameters Update"
        description="Altering core platform economics (fee percentage, negative threshold, or escrow days) affects all active workers and ledger debits. A compliance audit reason is mandatory."
        confirmText="Save Parameters & Log Audit"
        confirmVariant="primary"
        isLoading={updateMutation.isPending}
      />
    </div>
  );
}
