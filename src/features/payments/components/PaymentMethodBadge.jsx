import React from "react";
import { Banknote, CreditCard, ShieldCheck } from "lucide-react";

export function PaymentMethodBadge({ method }) {
  if (method === "CASH" || method === "cash") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
        <Banknote className="w-3 h-3 text-emerald-400" />
        <span>Cash on Site (15% Debit)</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30">
      <CreditCard className="w-3 h-3 text-blue-400" />
      <span>Online Razorpay (Escrow)</span>
    </span>
  );
}

export default PaymentMethodBadge;
