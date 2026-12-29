import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldAlert, ArrowLeft, Home, UserCheck } from "lucide-react";
import { useAuthStore } from "@/store";
import { ROLES } from "@/lib/constants";

export function Forbidden({ requiredPermission, message }) {
  const { user, role, setRole } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center p-6 select-none animate-in fade-in-50 duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800/90 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Shield Icon Badge */}
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto shadow-inner">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[11px] font-mono font-bold tracking-wider uppercase">
            HTTP 403 Forbidden
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Restricted Operational Area
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
            {message ||
              "Your administrator role does not have the authorization privileges required to access or execute actions on this platform resource."}
          </p>
        </div>

        {/* Current Identity & Required Privilege Box */}
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/90 text-left space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Logged in as:</span>
            <span className="text-white font-medium truncate max-w-[180px]">
              {user?.email || "admin@patchbro.com"}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Current Role:</span>
            <span className="font-mono font-bold text-amber-400 uppercase">
              {role || "Unknown"}
            </span>
          </div>
          {requiredPermission && (
            <div className="flex items-center justify-between text-slate-400 border-t border-slate-850 pt-1.5">
              <span>Required Capability:</span>
              <span className="font-mono font-bold text-rose-400 text-[11px]">
                {requiredPermission}
              </span>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Go Back
            </button>
            <Link
              to="/"
              className="px-4 py-2 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-950 text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-brand-500/20"
            >
              <Home className="w-3.5 h-3.5" />
              Return to Dashboard
            </Link>
          </div>

          {/* Quick Dev Switcher for convenience */}
          <div className="pt-3 border-t border-slate-850 flex items-center justify-center">
            <button
              type="button"
              onClick={() =>
                setRole(role === ROLES.SUPER_ADMIN ? ROLES.ADMIN : ROLES.SUPER_ADMIN)
              }
              className="text-[11px] text-slate-400 hover:text-brand-400 transition-colors flex items-center gap-1.5"
            >
              <UserCheck className="w-3 h-3 text-brand-400" />
              <span>
                Dev Role Switch (Currently {role}): Become{" "}
                {role === ROLES.SUPER_ADMIN ? "Admin" : "Super Admin"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Forbidden;
