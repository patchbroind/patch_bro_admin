import { useQuery } from "@tanstack/react-query";
import { disputesService } from "@/services/disputesService";

export function useDisputes(filters = {}) {
  return useQuery({
    queryKey: ["disputes", filters],
    queryFn: () => disputesService.getAll(filters),
  });
}

export function useDispute(id) {
  return useQuery({
    queryKey: ["dispute", id],
    queryFn: () => disputesService.getById(id),
    enabled: Boolean(id),
  });
}
