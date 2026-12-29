import { useQuery } from "@tanstack/react-query";
import { adminsService } from "@/services/adminsService";

export function useAdmins() {
  return useQuery({
    queryKey: ["admins"],
    queryFn: () => adminsService.getAll(),
  });
}
export default useAdmins;
