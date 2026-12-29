import { useQuery } from "@tanstack/react-query";
import { auditLogsService } from "@/services/auditLogsService";

export function useAuditLogs(filters = {}) {
  return useQuery({
    queryKey: ["audit-logs", filters],
    queryFn: () => auditLogsService.getAll(filters),
  });
}
export default useAuditLogs;
