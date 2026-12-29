import { useQuery } from "@tanstack/react-query";
import { notificationsService } from "@/services/notificationsService";

export function useNotifications(filters = {}) {
  return useQuery({
    queryKey: ["notifications", filters],
    queryFn: () => notificationsService.getAll(filters),
  });
}

export default useNotifications;
