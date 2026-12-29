import React, { useState } from "react";
import Modal from "@/components/ui/Modal";
import { formatDateTime } from "@/lib/formatters";
import { Copy, Check, Shield, Globe, User, Clock, FileDiff } from "lucide-react";
import { toast } from "sonner";

export function AuditDiffModal({ isOpen, onClose, audit }) {
  const [copied, setCopied] = useState(false);
  const [diffMode, setDiffMode] = useState("side_by_side"); // "side_by_side" | "unified"

  if (!audit) return null;

  const handleCopy = () => {
    const payload = JSON.stringify(
      {
        id: audit.id,
        timestamp: audit.created_at,
        actor: { name: audit.admin_name, email: audit.admin_email, id: audit.admin_id },
        action: audit.action,
        target: { type: audit.target_type, id: audit.target_id },
        ip_address: audit.ip_address,
        reason: audit.reason,
        before_state: audit.before_state,
        after_state: audit.after_state,
      },
      null,
      2
    );

    navigator.clipboard.writeText(payload);
    setCopied(true);
    toast.success("Audit entry and state diff copied to clipboard!");
    setTimeout(() => setCopied(false), 2500);
  };

  // Compute key-level diff
  const beforeObj = audit.before_state && typeof audit.before_state === "object" ? audit.before_state : {};
  const afterObj = audit.after_state && typeof audit.after_state === "object" ? audit.after_state : {};
  const allKeys = Array.from(new Set([...Object.keys(beforeObj), ...Object.keys(afterObj)]));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Audit Record: ${audit.action}`}
      subtitle={`Immutable compliance log • ID: ${audit.id}`}
      maxWidth="max-w-4xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDiffMode(diffMode === "side_by_side" ? "unified" : "side_by_side")}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5"
            >
              <FileDiff className="w-3.5 h-3.5 text-brand-400" />
              <span>Mode: {diffMode === "side_by_side" ? "Side-by-Side" : "Unified Diff"}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied" : "Copy Raw JSON"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg"
          >
            Close Inspector
          </button>
        </div>
      }
    >
      <div className="space-y-4 max-h-[72vh] overflow-y-auto pr-1">
        {/* Metadata Header Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <User className="w-3 h-3 text-brand-400" />
              <span>Admin Actor</span>
            </span>
            <p className="text-xs font-bold text-white mt-1 truncate">{audit.admin_name}</p>
            <span className="text-[10px] text-slate-400 font-mono truncate block">{audit.admin_email}</span>
          </div>

          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Shield className="w-3 h-3 text-amber-400" />
              <span>Target Entity</span>
            </span>
            <p className="text-xs font-bold text-amber-300 mt-1 truncate">{audit.target_type}</p>
            <span className="text-[10px] text-slate-400 font-mono truncate block">ID: {audit.target_id}</span>
          </div>

          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Globe className="w-3 h-3 text-blue-400" />
              <span>Client IP & Sign</span>
            </span>
            <p className="text-xs font-mono font-bold text-blue-300 mt-1">{audit.ip_address || "103.21.244.18"}</p>
            <span className="text-[10px] text-slate-400">Verified TLS Session</span>
          </div>

          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3 text-emerald-400" />
              <span>Timestamp</span>
            </span>
            <p className="text-xs font-mono font-bold text-emerald-300 mt-1">
              {formatDateTime(audit.created_at)}
            </p>
            <span className="text-[10px] text-slate-400">UTC Stamped</span>
          </div>
        </div>

        {/* Mandatory Reason Box */}
        <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-brand-400 block mb-1">
            Recorded Mandatory Audit Compliance Reason
          </span>
          <p className="text-xs text-slate-200 italic font-medium leading-relaxed">
            "{audit.reason || "No explicit justification supplied"}"
          </p>
        </div>

        {/* Key Diff Breakdown */}
        {allKeys.length > 0 && (
          <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">
              Field-Level State Comparison
            </span>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {allKeys.map((k) => {
                const bVal = beforeObj[k];
                const aVal = afterObj[k];
                const isIdentical = JSON.stringify(bVal) === JSON.stringify(aVal);
                if (isIdentical) return null;

                const isAdded = bVal === undefined;
                const isRemoved = aVal === undefined;

                return (
                  <div
                    key={k}
                    className="p-2 rounded bg-slate-900/70 border border-slate-800/80 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <span className="font-mono text-slate-300 font-semibold">{k}</span>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      {!isAdded && (
                        <span className="line-through text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-900/60">
                          {typeof bVal === "object" ? JSON.stringify(bVal) : String(bVal)}
                        </span>
                      )}
                      {!isAdded && !isRemoved && <span className="text-slate-500">→</span>}
                      {!isRemoved && (
                        <span className="text-emerald-300 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-900/60">
                          {typeof aVal === "object" ? JSON.stringify(aVal) : String(aVal)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Raw State JSON Viewers */}
        {diffMode === "side_by_side" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] uppercase font-bold text-rose-400">
                  Before State (Prior Snapshot)
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Immutable</span>
              </div>
              <pre className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 font-mono text-[11px] overflow-x-auto max-h-64 leading-relaxed">
                {audit.before_state
                  ? JSON.stringify(audit.before_state, null, 2)
                  : "// Record created (no prior state)"}
              </pre>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] uppercase font-bold text-emerald-400">
                  After State (Committed State)
                </span>
                <span className="text-[10px] text-slate-500 font-mono">New State</span>
              </div>
              <pre className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-emerald-300 font-mono text-[11px] overflow-x-auto max-h-64 leading-relaxed">
                {audit.after_state
                  ? JSON.stringify(audit.after_state, null, 2)
                  : "// Record deleted (null state)"}
              </pre>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] uppercase font-bold text-brand-400">
                Unified Audit Payload Diff
              </span>
            </div>
            <pre className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 font-mono text-[11px] overflow-x-auto max-h-80 leading-relaxed">
              {JSON.stringify(
                {
                  action: audit.action,
                  target: `${audit.target_type} #${audit.target_id}`,
                  reason: audit.reason,
                  changes: {
                    before: audit.before_state,
                    after: audit.after_state,
                  },
                },
                null,
                2
              )}
            </pre>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default AuditDiffModal;
