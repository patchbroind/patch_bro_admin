import React, { useState, useEffect } from "react";
import { Clock, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

export function ExpiryCountdown({ expiresAt, status, onExpire }) {
  const [timeLeft, setTimeLeft] = useState(() => {
    if (!expiresAt || status !== "pending") return 0;
    const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
    return diff > 0 ? diff : 0;
  });

  useEffect(() => {
    if (status !== "pending" || !expiresAt) return;

    const timer = setInterval(() => {
      const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
      if (diff <= 0) {
        setTimeLeft(0);
        clearInterval(timer);
        if (onExpire) onExpire();
      } else {
        setTimeLeft(diff);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt, status, onExpire]);

  if (status === "accepted") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        Accepted
      </span>
    );
  }

  if (status === "declined") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
        <XCircle className="w-3.5 h-3.5 text-rose-400" />
        Declined
      </span>
    );
  }

  if (status === "expired" || timeLeft <= 0) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
        Expired
      </span>
    );
  }

  // Pending countdown calculation
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const isUrgent = timeLeft < 30;
  const isWarning = timeLeft >= 30 && timeLeft < 60;

  const colorClasses = isUrgent
    ? "bg-rose-500/15 text-rose-400 border-rose-500/30 animate-pulse"
    : isWarning
    ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
    : "bg-blue-500/15 text-blue-400 border-blue-500/30";

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold border ${colorClasses}`}>
      <Clock className={`w-3.5 h-3.5 ${isUrgent ? "animate-spin" : ""}`} />
      <span>{formatted}</span>
      <span className="text-[10px] font-sans font-normal opacity-80">rem</span>
    </span>
  );
}

export default ExpiryCountdown;
