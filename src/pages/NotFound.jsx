import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { HelpCircle, ArrowLeft, Home, Compass } from "lucide-react";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center p-6 select-none animate-in fade-in-50 duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800/90 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto shadow-inner">
          <HelpCircle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-mono font-bold tracking-wider uppercase">
            HTTP 404 Not Found
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Unknown Administrative Route
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
            The operational view or resource URL you are attempting to access does not exist,
            was renamed, or has expired.
          </p>
        </div>

        {/* Quick Route Suggestions */}
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/90 text-left space-y-2 text-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Common Operational Destinations:
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <Link
              to="/jobs"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 transition-colors flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-brand-400" />
              <span>Jobs Lifecycle</span>
            </Link>
            <Link
              to="/withdrawals"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 transition-colors flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-brand-400" />
              <span>Withdrawals</span>
            </Link>
            <Link
              to="/disputes"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 transition-colors flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-brand-400" />
              <span>Disputes Hub</span>
            </Link>
            <Link
              to="/workers"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 transition-colors flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-brand-400" />
              <span>Workers List</span>
            </Link>
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Previous Page
          </button>
          <Link
            to="/"
            className="px-4 py-2 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-950 text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-brand-500/20"
          >
            <Home className="w-3.5 h-3.5" />
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
