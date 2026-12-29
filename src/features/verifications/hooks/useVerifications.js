import { useQuery } from "@tanstack/react-query";
import { workersService } from "@/services/workersService";

export function useVerifications() {
  return useQuery({
    queryKey: ["verifications-pending"],
    queryFn: () => workersService.getAll({ kyc_status: "PENDING" }),
  });
}
export default useVerifications;
