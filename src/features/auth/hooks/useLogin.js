import { useState } from "react";
import { useAuthStore } from "@/store";
import { toast } from "sonner";

export function useLogin() {
  const { login, isLoading } = useAuthStore();
  const [error, setError] = useState(null);

  const handleLogin = async (email, password) => {
    setError(null);
    try {
      const res = await login(email, password);
      if (res.success) {
        toast.success(`Welcome back, ${res.user.full_name}!`);
        return res.user;
      }
    } catch (err) {
      setError(err.message || "Failed to sign in");
      toast.error("Authentication failed. Please verify admin credentials.");
      throw err;
    }
  };

  return {
    login: handleLogin,
    isLoading,
    error,
  };
}
export default useLogin;
