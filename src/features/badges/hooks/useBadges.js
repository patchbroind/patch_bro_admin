import { useQuery } from "@tanstack/react-query";
import { badgesService } from "@/services/badgesService";

export function useBadges() {
  return useQuery({
    queryKey: ["badges"],
    queryFn: () => badgesService.getAll(),
  });
}

export function useBadgeHolders(badgeId) {
  return useQuery({
    queryKey: ["badge-holders", badgeId],
    queryFn: () => badgesService.getHolders(badgeId),
    enabled: Boolean(badgeId),
  });
}

export default useBadges;
