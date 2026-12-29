import React, { useState, useEffect } from "react";
import { CheckCircle2, Clock, AlertTriangle } from "lucide-react";

export function WithdrawalHoldingBadge({ holdingCleared, remainingSeconds = 0, status }) {
  const [secondsLeft, setSecondsLeft] = useState(remainingSeconds);

  useEffect(() => {
    setSecondsLeft(remainingSeconds);
  }, [remainingSeconds]);

  useEffect(() => {
    if (holdingCleared || status !== "PENDING" || secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [holdingCleared, status, secondsLeft]);

  if (status !== "PENDING") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-400 border border-slate-700">
        N/A ({status})
      </span>
    );
  }

  if (holdingCleared || secondsLeft <= 0) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        <span>Holding Cleared (Ready)</span>
      </span>
    );
  }

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
      <Clock className="w-3.5 h-3.5 animate-spin" />
      <span>{hours}h {minutes}m remaining</span>
    </span>
  );
}

export default WithdrawalHoldingBadge;
