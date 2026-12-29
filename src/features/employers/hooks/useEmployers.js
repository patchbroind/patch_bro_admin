import { useQuery } from "@tanstack/react-query";
import { employersService } from "@/services/employersService";

export function useEmployers(filters = {}) {
  return useQuery({
    queryKey: ["employers", filters],
    queryFn: () => employersService.getAll(filters),
  });
}

export function useEmployer(id) {
  return useQuery({
    queryKey: ["employer", id],
    queryFn: () => employersService.getById(id),
    enabled: Boolean(id),
  });
}
