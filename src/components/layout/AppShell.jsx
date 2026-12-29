import React, { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { useUIStore } from "@/store";
import { cn } from "@/utils/cn";
import { CommandPalette } from "@/components/common/CommandPalette";
import { useMarketplaceRealtime } from "@/hooks/useMarketplaceRealtime";

export function AppShell() {
  const { sidebarCollapsed, setMobileSidebarOpen } = useUIStore();
  const location = useLocation();

  // Initialize global real-time event listeners
  useMarketplaceRealtime();

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname, setMobileSidebarOpen]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex relative overflow-x-hidden">
      {/* Desktop & Mobile Responsive Sidebar */}
      <Sidebar />

      {/* Main Administrative Canvas */}
      <div
        className={cn(
          "flex-1 flex flex-col min-w-0 transition-all duration-300",
          sidebarCollapsed ? "lg:pl-20" : "lg:pl-64"
        )}
      >
        <Topbar />
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto animate-in fade-in-50 duration-200">
          <Outlet />
        </main>
      </div>

      {/* Global ⌘K Command Palette */}
      <CommandPalette />
    </div>
  );
}

export default AppShell;
