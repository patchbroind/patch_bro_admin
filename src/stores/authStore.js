import { create } from "zustand";
import { persist } from "zustand/middleware";
import { INITIAL_ADMINS } from "@/services/api/mockData";
import { ROLES } from "@/lib/constants";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: INITIAL_ADMINS[0], // Default logged-in as Super Admin
      role: ROLES.SUPER_ADMIN,
      isAuthenticated: true,
      isLoading: false,

      setUser: (user) => set({ user, role: user?.role || ROLES.ADMIN, isAuthenticated: Boolean(user) }),
      
      setRole: (newRole) => {
        const currentUser = get().user;
        set({
          role: newRole,
          user: currentUser ? { ...currentUser, role: newRole } : null,
        });
      },

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          // Check for predefined admin accounts
          const matched = INITIAL_ADMINS.find(
            (a) => a.email.toLowerCase() === email.toLowerCase()
          );
          if (matched) {
            set({
              user: matched,
              role: matched.role,
              isAuthenticated: true,
              isLoading: false,
            });
            return { success: true, user: matched };
          }

          // Fallback login as standard admin
          const fallbackUser = {
            id: `admin-${Date.now()}`,
            email,
            full_name: email.split("@")[0].replace(".", " "),
            role: email.includes("super") ? ROLES.SUPER_ADMIN : ROLES.ADMIN,
            status: "ACTIVE",
            last_login: new Date().toISOString(),
          };

          set({
            user: fallbackUser,
            role: fallbackUser.role,
            isAuthenticated: true,
            isLoading: false,
          });
          return { success: true, user: fallbackUser };
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => {
        set({ user: null, role: null, isAuthenticated: false });
      },

      isSuperAdmin: () => get().role === ROLES.SUPER_ADMIN,
    }),
    {
      name: "patchbro-admin-auth",
    }
  )
);
