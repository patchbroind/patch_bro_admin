import { useQuery } from "@tanstack/react-query";
import { reviewsService } from "@/services/reviewsService";

export function useReviews(filters = {}) {
  return useQuery({
    queryKey: ["reviews", filters],
    queryFn: () => reviewsService.getAll(filters),
  });
}
export default useReviews;
