import { useQuery } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => marketplaceApi.getDashboardStats(),
    refetchInterval: 15000,
  });
}
export default useDashboardStats;
