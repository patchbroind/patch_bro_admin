import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { withdrawalsService } from "@/services/withdrawalsService";
import { useAuthStore } from "@/store";
import { toast } from "sonner";

export function useWithdrawals(filters = {}) {
  return useQuery({
    queryKey: ["withdrawals", filters],
    queryFn: async () => {
      return await withdrawalsService.getAll(filters);
    },
    refetchInterval: 5000, // keep countdowns fresh
  });
}

export function useApproveWithdrawal() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async ({ id, reason }) => {
      return await withdrawalsService.approve(id, reason, user);
    },
    onSuccess: (withdrawal) => {
      toast.success(`Withdrawal approved for ${withdrawal.worker_name}`, {
        description: `₹${withdrawal.amount} dispatched via RazorpayX Payouts.`,
      });
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["wallets"] });
    },
    onError: (err) => {
      toast.error("Failed to approve withdrawal", {
        description: err.message || "An unexpected error occurred",
      });
    },
  });
}

export function useRejectWithdrawal() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async ({ id, reason }) => {
      return await withdrawalsService.reject(id, reason, user);
    },
    onSuccess: (withdrawal) => {
      toast.warning(`Withdrawal rejected for ${withdrawal.worker_name}`, {
        description: `₹${withdrawal.amount} refunded back to technician wallet balance.`,
      });
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["wallets"] });
    },
    onError: (err) => {
      toast.error("Failed to reject withdrawal", {
        description: err.message || "An unexpected error occurred",
      });
    },
  });
}

export function useBulkApproveWithdrawals() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async ({ ids, reason }) => {
      return await withdrawalsService.bulkApprove(ids, reason, user);
    },
    onSuccess: (approved) => {
      toast.success(`Batch approved ${approved.length} withdrawal payouts!`, {
        description: "All payments queued for bank processing.",
      });
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["wallets"] });
    },
    onError: (err) => {
      toast.error("Bulk approval failed", {
        description: err.message || "An unexpected error occurred",
      });
    },
  });
}

export default useWithdrawals;
