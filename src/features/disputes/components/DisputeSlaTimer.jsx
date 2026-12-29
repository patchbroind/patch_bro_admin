import React, { useEffect, useState } from "react";
import { AlertTriangle, Timer } from "lucide-react";

/**
 * Displays a live 24-hour SLA countdown timer for a dispute.
 * Goes red when under 4 hours, amber 4-8 hours, green otherwise.
 */
export default function DisputeSlaTimer({ deadline, slaHours = 24 }) {
  const [remaining, setRemaining] = useState(() => calcRemaining(deadline));

  useEffect(() => {
    const id = setInterval(() => setRemaining(calcRemaining(deadline)), 1000);
    return () => clearInterval(id);
  }, [deadline]);

  if (!deadline) return null;

  const { hours, minutes, seconds, expired, urgency } = remaining;

  const colors = {
    expired: "text-rose-400 border-rose-800 bg-rose-950/40",
    critical: "text-rose-400 border-rose-800 bg-rose-950/40",
    warning: "text-amber-400 border-amber-800 bg-amber-950/40",
    ok: "text-emerald-400 border-emerald-800 bg-emerald-950/40",
  };

  const colorClass = colors[urgency] || colors.ok;

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold ${colorClass}`}
    >
      {expired ? (
        <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
      ) : (
        <Timer className="w-3.5 h-3.5" />
      )}
      {expired ? (
        <span>SLA BREACHED</span>
      ) : (
        <span>
          SLA: {String(hours).padStart(2, "0")}:{String(minutes).padStart(2, "0")}:
          {String(seconds).padStart(2, "0")} left
        </span>
      )}
    </div>
  );
}

function calcRemaining(deadline) {
  const now = Date.now();
  const end = new Date(deadline).getTime();
  const diff = end - now;

  if (diff <= 0) return { hours: 0, minutes: 0, seconds: 0, expired: true, urgency: "expired" };

  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let urgency = "ok";
  if (hours < 4) urgency = "critical";
  else if (hours < 8) urgency = "warning";

  return { hours, minutes, seconds, expired: false, urgency };
}
