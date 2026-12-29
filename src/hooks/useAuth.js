import { useAuthStore } from "@/store";

export function useAuth() {
  const { user, role, isAuthenticated, isLoading, login, logout, isSuperAdmin } = useAuthStore();
  return {
    user,
    role,
    isAuthenticated,
    isLoading,
    login,
    logout,
    isSuperAdmin: isSuperAdmin(),
  };
}
export default useAuth;
