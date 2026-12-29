import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/store";
import { toast } from "sonner";

export function useInvitations(filters = {}) {
  return useQuery({
    queryKey: ["dispatched-invitations", filters],
    queryFn: async () => {
      return await marketplaceApi.getInvitations(filters);
    },
    refetchInterval: 5000, // keep realtime monitor fresh
  });
}

export function useResendInvitation() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async (invitationId) => {
      return await marketplaceApi.resendInvitation(invitationId, user);
    },
    onSuccess: (updatedInv) => {
      toast.success(`Invitation reset & resent to ${updatedInv.worker_name}`, {
        description: "Countdown timer refreshed with a 180s response window.",
      });
      queryClient.invalidateQueries({ queryKey: ["dispatched-invitations"] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (err) => {
      toast.error("Failed to resend invitation", {
        description: err.message || "An unexpected error occurred",
      });
    },
  });
}

export default useInvitations;
