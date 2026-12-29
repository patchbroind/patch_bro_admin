import React from "react";
import { Info } from "lucide-react";

export function WalletOverdraftBanner() {
  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex items-start gap-3">
      <Info className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
      <div className="text-xs space-y-1 text-slate-300">
        <p className="font-semibold text-white">Cash-in-Hand Settlement & Negative Overdraft Limit</p>
        <p className="text-slate-400 leading-relaxed">
          On cash jobs, the platform debits 15% from the technician wallet. If balance exceeds the <strong>-₹1,000 threshold</strong>, matching invites are halted until topped up or unblocked with an audit log.
        </p>
      </div>
    </div>
  );
}
export default WalletOverdraftBanner;
