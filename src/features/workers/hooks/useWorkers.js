import { useQuery } from "@tanstack/react-query";
import { workersService } from "@/services/workersService";

export function useWorkers(filters = {}) {
  return useQuery({
    queryKey: ["workers", filters],
    queryFn: () => workersService.getAll(filters),
  });
}

export function useWorker(id) {
  return useQuery({
    queryKey: ["worker", id],
    queryFn: () => workersService.getById(id),
    enabled: Boolean(id),
  });
}
