import { useQuery } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";

export function useReports(filters = {}) {
  return useQuery({
    queryKey: ["reports-analytics", filters],
    queryFn: () => marketplaceApi.getReportsData(filters),
    keepPreviousData: true,
  });
}

export default useReports;
