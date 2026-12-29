import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore, useUIStore } from "@/store";
import { ROLES } from "@/lib/constants";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { cn } from "@/utils/cn";
import { Tooltip } from "@/components/ui/Tooltip";
import {
  LayoutDashboard,
  UserSquare2,
  Users,
  ShieldCheck,
  Briefcase,
  Send,
  FileSpreadsheet,
  Layers,
  Wallet,
  CreditCard,
  ArrowDownToLine,
  Scale,
  Star,
  Award,
  Bell,
  BarChart3,
  Settings,
  Shield,
  History,
  LogOut,
  Wrench,
  ChevronLeft,
  X,
} from "lucide-react";

export function Sidebar() {
  const { user, role, logout, setRole } = useAuthStore();
  const {
    sidebarCollapsed,
    toggleSidebar,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    pendingWithdrawalsCount,
    pendingKycCount,
    openDisputesCount,
  } = useUIStore();
  const navigate = useNavigate();

  const superAdmin = isSuperAdmin(role);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // 6 Specified Navigation Groups
  const navSections = [
    {
      group: "Overview",
      items: [
        { label: "Dashboard", path: "/", icon: LayoutDashboard },
      ],
    },
    {
      group: "Users",
      items: [
        { label: "Employers", path: "/employers", icon: UserSquare2, permission: "MANAGE_EMPLOYERS" },
        { label: "Skilled Workers", path: "/workers", icon: Users, permission: "MANAGE_WORKERS" },
        {
          label: "KYC Verifications",
          path: "/verifications",
          icon: ShieldCheck,
          permission: "VERIFY_KYC",
          badge: pendingKycCount > 0 ? pendingKycCount : null,
          badgeColor: "bg-amber-500/20 text-amber-300 border border-amber-500/30",
        },
      ],
    },
    {
      group: "Operations",
      items: [
        { label: "Jobs Lifecycle", path: "/jobs", icon: Briefcase, permission: "MANAGE_JOBS" },
        { label: "Invitations & Dispatch", path: "/invitations", icon: Send, permission: "MANAGE_JOBS" },
        { label: "Job Sheets", path: "/jobsheets", icon: FileSpreadsheet, permission: "MANAGE_JOBS" },
      ],
    },
    {
      group: "Finance",
      items: [
        { label: "Wallets & Thresholds", path: "/wallets", icon: Wallet, permission: "MANAGE_WALLETS" },
        { label: "Payment Ledger", path: "/payments", icon: CreditCard, permission: "MANAGE_WALLETS" },
        {
          label: "Withdrawals Queue",
          path: "/withdrawals",
          icon: ArrowDownToLine,
          permission: "MANAGE_WITHDRAWALS",
          badge: pendingWithdrawalsCount > 0 ? pendingWithdrawalsCount : null,
          badgeColor: "bg-amber-500/20 text-amber-300 border border-amber-500/30",
        },
      ],
    },
    {
      group: "Trust & Safety",
      items: [
        {
          label: "Disputes Center",
          path: "/disputes",
          icon: Scale,
          permission: "MANAGE_DISPUTES",
          badge: openDisputesCount > 0 ? openDisputesCount : null,
          badgeColor: "bg-rose-500/20 text-rose-300 border border-rose-500/30",
        },
        { label: "Reviews Moderation", path: "/reviews", icon: Star, permission: "MODERATE_REVIEWS" },
        { label: "Badges & Reputation", path: "/badges", icon: Award, permission: "MANAGE_BADGE_RULES" },
      ],
    },
    {
      group: "System",
      items: [
        { label: "Broadcasts", path: "/notifications", icon: Bell, permission: "SEND_NOTIFICATIONS" },
        { label: "Financial Reports", path: "/reports", icon: BarChart3, permission: "VIEW_FINANCIAL_REPORTS" },
      ],
    },
    {
      group: "Super Admin",
      isSuperAdminSection: true,
      items: [
        { label: "Categories & Skills", path: "/categories", icon: Layers, superAdminOnly: true },
        { label: "Platform Parameters", path: "/settings", icon: Settings, superAdminOnly: true },
        { label: "Admin Users", path: "/admins", icon: Shield, superAdminOnly: true },
        { label: "Audit Logs", path: "/audit-logs", icon: History, superAdminOnly: true },
      ],
    },
  ];

  const sidebarContent = (isMobile = false) => {
    const isCollapsed = !isMobile && sidebarCollapsed;

    return (
      <div className="flex flex-col h-full bg-slate-950 border-r border-slate-800/80 select-none">
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-brand-500/20 shrink-0">
              <Wrench className="w-5 h-5 stroke-[2.5]" />
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                <h1 className="font-extrabold text-white text-base tracking-tight leading-none">
                  PATCH BRO
                </h1>
                <span className="text-[10px] font-bold text-brand-400 uppercase tracking-wider">
                  Admin Console
                </span>
              </div>
            )}
          </div>

          {/* Desktop Collapse Toggle */}
          {!isMobile && (
            <button
              type="button"
              onClick={toggleSidebar}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors"
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <ChevronLeft className={cn("w-4 h-4 transition-transform", isCollapsed && "rotate-180")} />
            </button>
          )}

          {/* Mobile Close Button */}
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Grouped Navigation */}
        <div className="flex-1 px-3 py-4 overflow-y-auto space-y-6">
          {navSections.map((section, sIdx) => {
            // Filter items by role / permission
            const visibleItems = section.items.filter((item) => {
              if (item.superAdminOnly && !superAdmin) return false;
              if (item.permission && !hasPermission(role, item.permission)) return false;
              return true;
            });

            if (visibleItems.length === 0) return null;

            return (
              <div key={sIdx} className="space-y-1">
                {!isCollapsed && (
                  section.isSuperAdminSection ? (
                    <div className="px-3 pt-3 pb-1 flex items-center justify-between border-t border-slate-800/60 mt-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                        <Shield className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>{section.group}</span>
                      </p>
                      <span className="px-1.5 py-0.2 text-[9px] font-black uppercase rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 tracking-tight">
                        ROOT
                      </span>
                    </div>
                  ) : (
                    <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {section.group}
                    </p>
                  )
                )}

                {visibleItems.map((item, iIdx) => {
                  const Icon = item.icon;
                  const navLink = (
                    <NavLink
                      key={iIdx}
                      to={item.path}
                      end={item.path === "/"}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all group select-none relative",
                          isCollapsed && "justify-center px-2",
                          isActive
                            ? "bg-brand-500/10 text-brand-300 border border-brand-500/30 font-semibold shadow-sm"
                            : "text-slate-400 hover:text-slate-100 hover:bg-slate-900/80 border border-transparent"
                        )
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                      {!isCollapsed && <span className="flex-1 truncate">{item.label}</span>}
                      {!isCollapsed && item.badge && (
                        <span className={cn("px-1.5 py-0.2 text-[10px] font-bold rounded-full", item.badgeColor)}>
                          {item.badge}
                        </span>
                      )}
                      {isCollapsed && item.badge && (
                        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-500" />
                      )}
                    </NavLink>
                  );

                  if (isCollapsed) {
                    return (
                      <Tooltip key={iIdx} text={item.label} position="right" className="w-full flex justify-center">
                        {navLink}
                      </Tooltip>
                    );
                  }

                  return navLink;
                })}
              </div>
            );
          })}
        </div>

        {/* Footer Role Switcher & User Avatar */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/70 shrink-0 space-y-2">
          {!isCollapsed && (
            <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-medium">Role:</span>
              <button
                type="button"
                onClick={() => setRole(role === ROLES.SUPER_ADMIN ? ROLES.ADMIN : ROLES.SUPER_ADMIN)}
                title="Toggle role for testing"
                className={cn(
                  "px-2 py-0.5 rounded-md font-bold transition-all border",
                  role === ROLES.SUPER_ADMIN
                    ? "bg-brand-500/20 text-brand-300 border-brand-500/40"
                    : "bg-blue-500/20 text-blue-300 border-blue-500/40"
                )}
              >
                {role === ROLES.SUPER_ADMIN ? "SUPER ADMIN" : "ADMIN"} ⇄
              </button>
            </div>
          )}

          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-brand-400 shrink-0 text-xs shadow-sm">
              {user?.full_name?.charAt(0) || "A"}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">{user?.full_name || "Admin"}</p>
                <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-900 transition-colors ml-auto"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={cn(
          "hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-300 shadow-2xl",
          sidebarCollapsed ? "w-20" : "w-64"
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Sidebar Overlay Drawer */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-64 max-w-[80vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
