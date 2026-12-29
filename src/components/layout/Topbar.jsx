import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useUIStore, useAuthStore } from "@/store";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { ROLES } from "@/lib/constants";
import { Dropdown } from "@/components/ui/Dropdown";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import {
  Menu,
  Bell,
  Search,
  Database,
  AlertTriangle,
  LogOut,
  Settings,
  Shield,
  User,
  ArrowRight,
  ExternalLink,
  CheckCheck,
} from "lucide-react";

export function Topbar() {
  const {
    toggleSidebar,
    toggleMobileSidebar,
    pendingWithdrawalsCount,
    openDisputesCount,
    pendingKycCount,
    unreadNotificationsCount,
    setCounts,
  } = useUIStore();
  const { user, role, logout, setRole } = useAuthStore();
  const [alertsOpen, setAlertsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const totalUrgent = pendingWithdrawalsCount + openDisputesCount + pendingKycCount;

  // Realtime notification subscription via Supabase if configured
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel("admin-topbar-alerts")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        () => {
          setCounts({ unreadNotificationsCount: unreadNotificationsCount + 1 });
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "withdrawals" },
        async () => {
          const { count } = await supabase
            .from("withdrawals")
            .select("*", { count: "exact", head: true })
            .in("status", ["pending", "holding"]);
          if (count !== null) setCounts({ pendingWithdrawalsCount: count });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [setCounts, unreadNotificationsCount]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Generate dynamic breadcrumbs based on pathname
  const pathParts = location.pathname.split("/").filter(Boolean);
  const breadcrumbItems = pathParts.map((part, index) => {
    const to = "/" + pathParts.slice(0, index + 1).join("/");
    const label = part
      .replace(/-/g, " ")
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase());
    return { label, to: index === pathParts.length - 1 ? undefined : to };
  });

  return (
    <>
      <header className="h-16 px-4 sm:px-6 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between sticky top-0 z-20">
        {/* Left: Mobile Drawer Trigger + Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={toggleMobileSidebar}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* Breadcrumbs */}
          <div className="hidden sm:block">
            <Breadcrumbs items={breadcrumbItems} />
          </div>
        </div>

        {/* Center/Right: Global Search + Database Status + Notifications + Avatar */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Global Search Quick Trigger */}
          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new CustomEvent("patchbro:open-command-palette"));
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors text-xs"
            title="Search command palette (⌘K / Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden md:inline-block">Search console...</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-slate-850 rounded border border-slate-700 text-slate-400">
              ⌘K
            </kbd>
          </button>

          {/* Database Live Status Indicator */}
          <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs select-none">
            <Database
              className={`w-3.5 h-3.5 ${
                isSupabaseConfigured ? "text-emerald-400" : "text-brand-400 animate-pulse"
              }`}
            />
            <span className="text-slate-400 font-medium">Engine:</span>
            <span
              className={
                isSupabaseConfigured
                  ? "text-emerald-300 font-semibold"
                  : "text-brand-300 font-semibold"
              }
            >
              {isSupabaseConfigured ? "Supabase Live" : "Dev Mock Sync"}
            </span>
          </div>

          {/* Notifications Bell with Realtime Badge */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAlertsOpen(!alertsOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 relative transition-colors"
              title="Real-time Operational Alerts"
              aria-label="Real-time alerts"
            >
              <Bell className="w-4 h-4" />
              {totalUrgent > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-500 text-slate-950 text-[10px] font-extrabold flex items-center justify-center animate-pulse shadow-md shadow-brand-500/30">
                  {totalUrgent}
                </span>
              )}
            </button>

            {alertsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 p-4 space-y-3 animate-in fade-in-0 zoom-in-95">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      Operational Queues
                    </h4>
                    <Badge variant="primary" size="xs">
                      {totalUrgent} Actionable
                    </Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAlertsOpen(false)}
                    className="text-[11px] text-slate-500 hover:text-slate-300 flex items-center gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Dismiss</span>
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  {pendingWithdrawalsCount > 0 && (
                    <Link
                      to="/withdrawals"
                      onClick={() => setAlertsOpen(false)}
                      className="flex items-start gap-3 p-3 rounded-xl bg-amber-950/20 border border-amber-900/40 hover:bg-amber-950/40 transition-colors group"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-semibold text-amber-300 flex items-center justify-between">
                          <span>{pendingWithdrawalsCount} Withdrawals In Queue</span>
                          <ArrowRight className="w-3 h-3 text-amber-500 group-hover:translate-x-1 transition-transform" />
                        </p>
                        <p className="text-slate-400 text-[11px] mt-0.5">
                          Requires 2-day holding check and Razorpay payout authorization.
                        </p>
                      </div>
                    </Link>
                  )}

                  {openDisputesCount > 0 && (
                    <Link
                      to="/disputes"
                      onClick={() => setAlertsOpen(false)}
                      className="flex items-start gap-3 p-3 rounded-xl bg-rose-950/20 border border-rose-900/40 hover:bg-rose-950/40 transition-colors group"
                    >
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-semibold text-rose-300 flex items-center justify-between">
                          <span>{openDisputesCount} Escalated Dispute</span>
                          <ArrowRight className="w-3 h-3 text-rose-500 group-hover:translate-x-1 transition-transform" />
                        </p>
                        <p className="text-slate-400 text-[11px] mt-0.5">
                          Review before/after proof photos & arbitrate settlement.
                        </p>
                      </div>
                    </Link>
                  )}

                  {pendingKycCount > 0 && (
                    <Link
                      to="/verifications"
                      onClick={() => setAlertsOpen(false)}
                      className="flex items-start gap-3 p-3 rounded-xl bg-blue-950/20 border border-blue-900/40 hover:bg-blue-950/40 transition-colors group"
                    >
                      <Shield className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-semibold text-blue-300 flex items-center justify-between">
                          <span>{pendingKycCount} Worker KYC Review</span>
                          <ArrowRight className="w-3 h-3 text-blue-500 group-hover:translate-x-1 transition-transform" />
                        </p>
                        <p className="text-slate-400 text-[11px] mt-0.5">
                          Verify uploaded Aadhaar & trade certifications.
                        </p>
                      </div>
                    </Link>
                  )}
                </div>

                <div className="pt-1 border-t border-slate-800 text-center">
                  <Link
                    to="/notifications"
                    onClick={() => setAlertsOpen(false)}
                    className="text-[11px] text-brand-400 hover:text-brand-300 font-semibold"
                  >
                    Open Broadcast Notification Center →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Admin Avatar & Role Dropdown */}
          <Dropdown
            trigger={
              <button
                type="button"
                className="flex items-center gap-2.5 pl-2 py-1 pr-1.5 rounded-xl hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 cursor-pointer"
              >
                <Avatar
                  name={user?.full_name || "Admin"}
                  size="sm"
                  status="online"
                />
                <div className="hidden md:flex flex-col text-left">
                  <span className="text-xs font-semibold text-white leading-tight truncate max-w-[120px]">
                    {user?.full_name || "Admin"}
                  </span>
                  <span className="text-[10px] text-brand-400 font-mono font-bold tracking-wider">
                    {role === ROLES.SUPER_ADMIN ? "SUPER ADMIN" : "ADMIN"}
                  </span>
                </div>
              </button>
            }
            items={[
              {
                header: `${user?.email || "admin@patchbro.com"}`,
              },
              {
                label: `Switch to ${role === ROLES.SUPER_ADMIN ? "Admin" : "Super Admin"}`,
                icon: <Shield className="w-4 h-4 text-brand-400" />,
                onClick: () =>
                  setRole(role === ROLES.SUPER_ADMIN ? ROLES.ADMIN : ROLES.SUPER_ADMIN),
              },
              {
                label: "Platform Settings",
                icon: <Settings className="w-4 h-4 text-slate-400" />,
                onClick: () => navigate("/settings"),
              },
              {
                label: "Audit Logs",
                icon: <Database className="w-4 h-4 text-slate-400" />,
                onClick: () => navigate("/audit-logs"),
              },
              { divider: true },
              {
                label: "Sign Out",
                icon: <LogOut className="w-4 h-4 text-rose-400" />,
                danger: true,
                onClick: handleLogout,
              },
            ]}
            align="right"
          />
        </div>
      </header>
    </>
  );
}

export default Topbar;
