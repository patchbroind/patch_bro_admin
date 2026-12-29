import { create } from "zustand";

const getSavedSidebarState = () => {
  try {
    const saved = localStorage.getItem("patchbro_sidebar_collapsed");
    return saved !== null ? JSON.parse(saved) : false;
  } catch {
    return false;
  }
};

export const useUIStore = create((set) => ({
  sidebarCollapsed: getSavedSidebarState(),
  mobileSidebarOpen: false,

  toggleSidebar: () =>
    set((state) => {
      const next = !state.sidebarCollapsed;
      try {
        localStorage.setItem("patchbro_sidebar_collapsed", JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return { sidebarCollapsed: next };
    }),

  setSidebarCollapsed: (collapsed) => {
    try {
      localStorage.setItem("patchbro_sidebar_collapsed", JSON.stringify(collapsed));
    } catch (e) {
      console.error(e);
    }
    set({ sidebarCollapsed: collapsed });
  },

  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
  toggleMobileSidebar: () => set((state) => ({ mobileSidebarOpen: !state.mobileSidebarOpen })),

  commandPaletteOpen: false,
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

  // Operational notification counts
  pendingWithdrawalsCount: 2,
  pendingKycCount: 1,
  openDisputesCount: 1,
  unreadNotificationsCount: 3,
  setCounts: (counts) => set((state) => ({ ...state, ...counts })),
}));
export default useUIStore;
