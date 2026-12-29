import React from "react";
import { Link } from "react-router-dom";
import { formatPhoneNumber } from "@/lib/formatters";
import { ShieldCheck, ArrowRight } from "lucide-react";

export function VerificationQueueItem({ worker, onApprove, onReject }) {
  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <img
          src={worker.avatar_url}
          alt={worker.full_name}
          className="w-10 h-10 rounded-xl object-cover border border-slate-700"
        />
        <div>
          <h4 className="text-sm font-bold text-white">{worker.full_name}</h4>
          <span className="text-xs text-slate-400 font-mono">{formatPhoneNumber(worker.phone)}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link
          to={`/workers/${worker.id}`}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1"
        >
          <span>Inspect Docs</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
export default VerificationQueueItem;
