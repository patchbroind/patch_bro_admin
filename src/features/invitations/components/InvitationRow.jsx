import React from "react";
import { Link } from "react-router-dom";
import { formatDateTime } from "@/lib/formatters";

export function InvitationRow({ invitation }) {
  return (
    <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
      <div>
        <div className="flex items-center gap-2">
          <Link to={`/jobs/${invitation.job_id}`} className="font-mono font-bold text-brand-400 hover:underline">
            {invitation.job_code}
          </Link>
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              invitation.status === "ACCEPTED"
                ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                : "bg-slate-800 text-slate-400 border border-slate-700"
            }`}
          >
            {invitation.status}
          </span>
        </div>
        <p className="text-slate-300 font-medium mt-1">Dispatched to: {invitation.worker_name}</p>
        <span className="text-[10px] text-slate-500">
          Match score: {invitation.score}% • {invitation.distance_km} km away
        </span>
      </div>
      <span className="text-slate-400">{formatDateTime(invitation.dispatched_at)}</span>
    </div>
  );
}
export default InvitationRow;
