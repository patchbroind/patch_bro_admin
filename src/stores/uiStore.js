import { create } from "zustand";

export const useUIStore = create((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  
  // Quick global search modal
  commandPaletteOpen: false,
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

  // Notification badge counts
  pendingWithdrawalsCount: 2,
  pendingKycCount: 1,
  openDisputesCount: 1,
  setCounts: (counts) => set((state) => ({ ...state, ...counts })),
}));
