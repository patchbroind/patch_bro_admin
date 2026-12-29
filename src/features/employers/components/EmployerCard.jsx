import React from "react";
import { formatPhoneNumber, formatCurrency } from "@/lib/formatters";
import { Phone, Mail, MapPin } from "lucide-react";

export function EmployerCard({ employer }) {
  if (!employer) return null;
  return (
    <div className="glass-card p-6 border-slate-800 space-y-4">
      <div className="flex items-center gap-3 border-b border-slate-800/80 pb-3">
        <img
          src={employer.avatar_url}
          alt={employer.full_name}
          className="w-12 h-12 rounded-xl object-cover border border-slate-700"
        />
        <div>
          <h3 className="text-sm font-bold text-white">{employer.full_name}</h3>
          <span className="text-[11px] text-slate-400 font-mono">{formatPhoneNumber(employer.phone)}</span>
        </div>
      </div>

      <div className="space-y-2 text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span>{employer.email}</span>
        </div>
        <div className="flex items-start gap-2">
          <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
          <span>{employer.address}</span>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-800/80 flex justify-between text-xs">
        <span className="text-slate-400">Total Spent:</span>
        <span className="font-mono font-bold text-white">{formatCurrency(employer.total_spent)}</span>
      </div>
    </div>
  );
}
export default EmployerCard;
