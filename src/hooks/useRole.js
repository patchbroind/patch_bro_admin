import { useAuthStore } from "@/store";
import { ROLES } from "@/lib/constants";
import { hasPermission } from "@/lib/permissions";

export function useRole() {
  const { role } = useAuthStore();

  return {
    role,
    isSuperAdmin: role === ROLES.SUPER_ADMIN,
    isAdmin: role === ROLES.ADMIN,
    can: (permission) => hasPermission(role, permission),
  };
}
export default useRole;
