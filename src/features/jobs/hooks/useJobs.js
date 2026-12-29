import { useQuery } from "@tanstack/react-query";
import { jobsService } from "@/services/jobsService";

export function useJobs(filters = {}) {
  return useQuery({
    queryKey: ["jobs", filters],
    queryFn: () => jobsService.getAll(filters),
  });
}

export function useJob(id) {
  return useQuery({
    queryKey: ["job", id],
    queryFn: () => jobsService.getById(id),
    enabled: Boolean(id),
  });
}
