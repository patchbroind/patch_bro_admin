import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useUIStore, useAuthStore } from "@/store";
import { isSuperAdmin } from "@/lib/permissions";
import {
  Search,
  LayoutDashboard,
  Briefcase,
  Users,
  UserSquare2,
  ShieldCheck,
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
  FileSpreadsheet,
  Layers,
  ArrowRight,
  Sparkles,
  Command,
  Send,
} from "lucide-react";
import {
  INITIAL_JOBS,
  INITIAL_WORKERS,
  INITIAL_EMPLOYERS,
  INITIAL_DISPUTES,
} from "@/services/api/mockData";

export function CommandPalette() {
  const { role } = useAuthStore();
  const superAdmin = isSuperAdmin(role);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef(null);

  // Global shortcut listener: ⌘K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  // Focus input on open
  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Static Navigation Pages
  const pages = useMemo(
    () => [
      { id: "page-dash", title: "Marketplace Dashboard", subtitle: "Operational overview & real-time metrics", path: "/", icon: LayoutDashboard, category: "Navigation" },
      { id: "page-jobs", title: "Jobs Lifecycle", subtitle: "Job orders, dispatch, and completion tracking", path: "/jobs", icon: Briefcase, category: "Navigation" },
      { id: "page-invitations", title: "Invitations & Dispatch Queue", subtitle: "Top-5 candidate worker invitations", path: "/invitations", icon: Send, category: "Navigation" },
      { id: "page-jobsheets", title: "Job Sheets & Assessments", subtitle: "Technician work quotes & photo evidence", path: "/jobsheets", icon: FileSpreadsheet, category: "Navigation" },
      { id: "page-workers", title: "Skilled Workers Directory", subtitle: "Technician profiles, ratings, and skills", path: "/workers", icon: Users, category: "Navigation" },
      { id: "page-employers", title: "Employer Accounts", subtitle: "Customer profiles, job history, and billing", path: "/employers", icon: UserSquare2, category: "Navigation" },
      { id: "page-kyc", title: "KYC Verifications Queue", subtitle: "Aadhaar, PAN, and skill certifications", path: "/verifications", icon: ShieldCheck, category: "Navigation" },
      { id: "page-wallets", title: "Worker Wallets & Overdraft", subtitle: "Float balances and negative threshold watchlist", path: "/wallets", icon: Wallet, category: "Navigation" },
      { id: "page-payments", title: "Payment Ledger & Settlement", subtitle: "Cash vs online payments reconciliation", path: "/payments", icon: CreditCard, category: "Navigation" },
      { id: "page-withdrawals", title: "Withdrawals Approval Queue", subtitle: "Holding period release countdown & payouts", path: "/withdrawals", icon: ArrowDownToLine, category: "Navigation" },
      { id: "page-disputes", title: "Disputes Resolution Center", subtitle: "Claim investigations and refund arbitration", path: "/disputes", icon: Scale, category: "Navigation" },
      { id: "page-reviews", title: "Reviews Moderation", subtitle: "Rating distributions and abuse flags", path: "/reviews", icon: Star, category: "Navigation" },
      { id: "page-badges", title: "Badges & Reputation Rules", subtitle: "Skill and performance badge definitions", path: "/badges", icon: Award, category: "Navigation" },
      { id: "page-notifications", title: "Broadcast Notifications", subtitle: "Compose targeted push messages", path: "/notifications", icon: Bell, category: "Navigation" },
      { id: "page-reports", title: "Financial & Operational Reports", subtitle: "Settlement accounting & BI builder", path: "/reports", icon: BarChart3, category: "Navigation" },
      { id: "page-categories", title: "Categories & Skills Registry", subtitle: "Service verticals and rate cards (Super Admin)", path: "/categories", icon: Layers, category: "Super Admin", superAdminOnly: true },
      { id: "page-settings", title: "Platform Parameters", subtitle: "Commission take-rate, matching weights, thresholds", path: "/settings", icon: Settings, category: "Super Admin", superAdminOnly: true },
      { id: "page-admins", title: "Staff Admin Accounts", subtitle: "RBAC security clearance & permissions matrix", path: "/admins", icon: Shield, category: "Super Admin", superAdminOnly: true },
      { id: "page-audit", title: "Immutable Audit Trail", subtitle: "SOC2 compliant change records & diffs", path: "/audit-logs", icon: History, category: "Super Admin", superAdminOnly: true },
    ].filter((p) => !p.superAdminOnly || superAdmin),
    [superAdmin]
  );

  // Dynamic Entities from mock datasets
  const entities = useMemo(() => {
    const list = [];

    // Jobs
    (INITIAL_JOBS || []).slice(0, 8).forEach((j) => {
      list.push({
        id: `job-${j.id}`,
        title: `Job #${j.job_code || j.id}`,
        subtitle: `${j.title} • ${j.status} • ₹${j.final_amount || j.estimated_amount || 0}`,
        path: `/jobs/${j.id}`,
        icon: Briefcase,
        category: "Jobs",
      });
    });

    // Workers
    (INITIAL_WORKERS || []).slice(0, 8).forEach((w) => {
      list.push({
        id: `worker-${w.id}`,
        title: w.full_name,
        subtitle: `${w.skills?.[0] || "Technician"} • ${w.city} • ★${w.rating}`,
        path: `/workers/${w.id}`,
        icon: Users,
        category: "Skilled Workers",
      });
    });

    // Employers
    (INITIAL_EMPLOYERS || []).slice(0, 6).forEach((emp) => {
      list.push({
        id: `employer-${emp.id}`,
        title: emp.full_name,
        subtitle: `${emp.company_name ? emp.company_name + " • " : ""}${emp.city} • ${emp.total_jobs_posted || 0} jobs`,
        path: `/employers/${emp.id}`,
        icon: UserSquare2,
        category: "Employers",
      });
    });

    // Disputes
    (INITIAL_DISPUTES || []).slice(0, 6).forEach((d) => {
      list.push({
        id: `dispute-${d.id}`,
        title: `Dispute #${d.id}`,
        subtitle: `${d.reason || "Dispute"} • ${d.status} • ₹${d.dispute_amount || 0}`,
        path: `/disputes/${d.id}`,
        icon: Scale,
        category: "Disputes",
      });
    });

    return list;
  }, []);

  // Filtered items based on search query
  const filteredItems = useMemo(() => {
    if (!query.trim()) {
      return pages.slice(0, 8);
    }
    const q = query.toLowerCase();

    const matchedPages = pages.filter(
      (p) => p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q)
    );

    const matchedEntities = entities.filter(
      (e) => e.title.toLowerCase().includes(q) || e.subtitle.toLowerCase().includes(q)
    );

    return [...matchedPages, ...matchedEntities].slice(0, 15);
  }, [query, pages, entities]);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
    } else if (e.key === "Enter" && filteredItems[selectedIndex]) {
      e.preventDefault();
      const item = filteredItems[selectedIndex];
      setOpen(false);
      navigate(item.path);
    }
  };

  const handleSelect = (item) => {
    setOpen(false);
    navigate(item.path);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in-50 duration-150">
      {/* Backdrop click to close */}
      <div className="fixed inset-0" onClick={() => setOpen(false)} />

      {/* Palette Container */}
      <div
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-slate-200 z-10 animate-in zoom-in-95 duration-150"
        onKeyDown={handleKeyDown}
      >
        {/* Search Header */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-950/60">
          <Search className="w-5 h-5 text-brand-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search any page, job code (PB-JOB-...), technician, employer, or dispute..."
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold text-slate-400 bg-slate-800 rounded border border-slate-700">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 space-y-1">
              <p className="font-semibold text-slate-400">No matching operational records found</p>
              <p>Try searching for a job code, worker name, or navigation page title.</p>
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = selectedIndex === idx;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left transition-all ${
                    isSelected
                      ? "bg-brand-500/15 text-white border border-brand-500/30"
                      : "text-slate-300 hover:bg-slate-800/60 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-brand-500 text-slate-950 font-bold"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs truncate text-white">
                          {item.title}
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 uppercase tracking-wider">
                          {item.category}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 block truncate">
                        {item.subtitle}
                      </span>
                    </div>
                  </div>

                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected ? "text-brand-400 translate-x-1" : "text-slate-600"
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="p-2.5 bg-slate-950/80 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-mono px-4">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Jump to Entity</span>
          </div>
          <span>Patchbro Command Palette • ⌘K</span>
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;
