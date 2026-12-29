import React from "react";
import { NavLink } from "react-router-dom";
import { Layers, Settings, Shield, History, Sparkles } from "lucide-react";
import { cn } from "@/utils/cn";

export function SuperAdminNav({ activeKey = "categories" }) {
  const tabs = [
    {
      key: "categories",
      label: "Categories & Skills",
      path: "/categories",
      icon: Layers,
      description: "Service taxonomy & pricing rules",
    },
    {
      key: "settings",
      label: "Platform Parameters",
      path: "/settings",
      icon: Settings,
      description: "Economics, take-rates & algorithms",
    },
    {
      key: "admins",
      label: "Staff Admins",
      path: "/admins",
      icon: Shield,
      description: "RBAC security clearance",
    },
    {
      key: "audit",
      label: "Audit Logs",
      path: "/audit-logs",
      icon: History,
      description: "Immutable compliance trail",
    },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2 rounded-2xl bg-slate-900/80 border border-amber-500/20 shadow-lg">
      <div className="flex items-center gap-2 px-3 py-1.5 shrink-0">
        <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
          Super Admin Console
        </span>
      </div>

      <nav className="flex flex-wrap items-center gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.key}
              to={tab.path}
              end={tab.path === "/settings" || tab.path === "/categories"}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all",
                  isActive
                    ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/80"
                )
              }
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

export default SuperAdminNav;
