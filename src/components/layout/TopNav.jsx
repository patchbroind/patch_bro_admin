import React, { useState } from "react";
import { useUIStore } from "@/stores/uiStore";
import { useAuthStore } from "@/stores/authStore";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  Menu,
  Bell,
  Search,
  Database,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function TopNav() {
  const { toggleSidebar, sidebarCollapsed, pendingWithdrawalsCount, openDisputesCount } = useUIStore();
  const { user, role } = useAuthStore();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const totalUrgent = pendingWithdrawalsCount + openDisputesCount;

  return (
    <header className="h-16 px-6 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between sticky top-0 z-20">
      {/* Left: Sidebar toggle + Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors"
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Database Connectivity Indicator */}
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs">
          <Database className={`w-3.5 h-3.5 ${isSupabaseConfigured ? "text-emerald-400" : "text-amber-400"}`} />
          <span className="text-slate-400 font-medium">
            Supabase:
          </span>
          <span className={isSupabaseConfigured ? "text-emerald-300 font-semibold" : "text-amber-300 font-semibold"}>
            {isSupabaseConfigured ? "Live Postgres" : "Local Dev Engine"}
          </span>
        </div>
      </div>

      {/* Right: Actions, Notifications, User */}
      <div className="flex items-center gap-3">
        {/* Urgent Alerts Popover */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 relative transition-colors"
            title="Operational Alerts"
          >
            <Bell className="w-4 h-4" />
            {totalUrgent > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold flex items-center justify-center animate-pulse">
                {totalUrgent}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Operational Action Items
                </h4>
                <span className="text-[10px] text-amber-400 font-semibold">
                  {totalUrgent} Pending
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {pendingWithdrawalsCount > 0 && (
                  <Link
                    to="/finance/withdrawals"
                    onClick={() => setNotificationsOpen(false)}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg bg-amber-950/30 border border-amber-900/40 hover:bg-amber-950/50 transition-colors"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-amber-300">
                        {pendingWithdrawalsCount} Withdrawals Pending
                      </p>
                      <p className="text-slate-400 text-[11px]">
                        Requires 2-day holding check & admin approval.
                      </p>
                    </div>
                  </Link>
                )}

                {openDisputesCount > 0 && (
                  <Link
                    to="/disputes"
                    onClick={() => setNotificationsOpen(false)}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg bg-rose-950/30 border border-rose-900/40 hover:bg-rose-950/50 transition-colors"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-rose-300">
                        {openDisputesCount} Active Customer Dispute
                      </p>
                      <p className="text-slate-400 text-[11px]">
                        Review Job Sheet proof photos & settle payment.
                      </p>
                    </div>
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Current User Badge */}
        <div className="flex items-center gap-2 pl-3 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center font-bold text-amber-400 text-xs">
            {user?.full_name?.slice(0, 2).toUpperCase() || "PB"}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-white leading-tight">
              {user?.full_name || "Aleef Khan"}
            </p>
            <p className="text-[10px] text-amber-400 font-mono">
              {role?.toUpperCase()}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
