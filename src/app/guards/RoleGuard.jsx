import React from "react";
import { Outlet, Link } from "react-router-dom";
import { useAuthStore } from "@/store";
import { ROLES } from "@/lib/constants";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function RoleGuard({ allowedRoles = [ROLES.SUPER_ADMIN] }) {
  const { role } = useAuthStore();

  if (!allowedRoles.includes(role)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Super Admin Privileges Required
        </h2>
        <p className="mt-2 text-sm text-slate-400 max-w-md">
          This system resource is restricted to Super Administrators. You are currently logged in as a standard <strong className="text-slate-200 uppercase">{role}</strong>.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
