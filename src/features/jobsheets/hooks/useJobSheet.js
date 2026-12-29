import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/store";
import { toast } from "sonner";

export function useJobSheet(idOrJobId) {
  return useQuery({
    queryKey: ["jobsheet", idOrJobId],
    queryFn: async () => {
      if (!idOrJobId) return null;
      return await marketplaceApi.getJobSheetById(idOrJobId);
    },
    enabled: Boolean(idOrJobId),
  });
}

export function useJobSheets(filters = {}) {
  return useQuery({
    queryKey: ["jobsheets", filters],
    queryFn: async () => {
      return await marketplaceApi.getJobSheets(filters);
    },
  });
}

export function useAddJobSheetNote() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async ({ jobSheetId, noteText }) => {
      return await marketplaceApi.addJobSheetSupportNote(jobSheetId, noteText, user);
    },
    onSuccess: (updatedSheet) => {
      toast.success("Support audit note appended", {
        description: "Recorded permanently to tamper-proof administrative log.",
      });
      queryClient.invalidateQueries({ queryKey: ["jobsheet", updatedSheet.id] });
      queryClient.invalidateQueries({ queryKey: ["jobsheet", updatedSheet.job_id] });
      queryClient.invalidateQueries({ queryKey: ["jobsheets"] });
    },
    onError: (err) => {
      toast.error("Failed to append support note", {
        description: err.message || "An unexpected error occurred",
      });
    },
  });
}

export default useJobSheet;
