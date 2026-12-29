import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { walletsService } from "@/services/walletsService";
import { useAuthStore } from "@/store";
import { toast } from "sonner";

export function useWallets(filters = {}) {
  return useQuery({
    queryKey: ["wallets", filters],
    queryFn: async () => {
      return await walletsService.getAll(filters);
    },
  });
}

export function useNegativeWatchlist() {
  return useQuery({
    queryKey: ["negative-wallets-watchlist"],
    queryFn: async () => {
      return await walletsService.getNegativeWatchlist();
    },
  });
}

export function useWalletBlocksHistory() {
  return useQuery({
    queryKey: ["wallet-blocks-history"],
    queryFn: async () => {
      return await walletsService.getBlocksHistory();
    },
  });
}

export function useUnblockWallet() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async ({ walletId, reason }) => {
      return await walletsService.unblock(walletId, reason, user);
    },
    onSuccess: (wallet) => {
      toast.success("Wallet unblocked & restored to service", {
        description: "Matching dispatch invites re-enabled for technician.",
      });
      queryClient.invalidateQueries({ queryKey: ["wallets"] });
      queryClient.invalidateQueries({ queryKey: ["negative-wallets-watchlist"] });
      queryClient.invalidateQueries({ queryKey: ["wallet-blocks-history"] });
    },
    onError: (err) => {
      toast.error("Failed to unblock wallet", {
        description: err.message || "An unexpected error occurred",
      });
    },
  });
}

export function useAdjustWallet() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async ({ workerId, amount, type, reason }) => {
      return await walletsService.adjust(workerId, amount, type, reason, user);
    },
    onSuccess: (result) => {
      toast.success("Double-entry adjustment executed successfully", {
        description: `New balance: ₹${result.wallet.balance}`,
      });
      queryClient.invalidateQueries({ queryKey: ["wallets"] });
      queryClient.invalidateQueries({ queryKey: ["negative-wallets-watchlist"] });
      queryClient.invalidateQueries({ queryKey: ["wallet-ledger"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
    onError: (err) => {
      toast.error("Failed to adjust wallet", {
        description: err.message || "An unexpected error occurred",
      });
    },
  });
}

export default useWallets;
