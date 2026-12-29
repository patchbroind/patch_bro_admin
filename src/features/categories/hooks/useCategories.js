import { useQuery } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";

export function useCategories(filters = {}) {
  return useQuery({
    queryKey: ["categories", filters],
    queryFn: () => marketplaceApi.getCategories(filters),
  });
}
export default useCategories;
