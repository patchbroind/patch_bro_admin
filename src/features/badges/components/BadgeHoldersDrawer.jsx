import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { X, ShieldOff, Users } from "lucide-react";
import { badgesService } from "@/services/badgesService";
import { useAuthStore } from "@/store";
import { formatDateTime } from "@/lib/formatters";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function BadgeHoldersDrawer({ isOpen, onClose, badge }) {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [revoking, setRevoking] = useState(false);

  const { data: holders = [], isLoading } = useQuery({
    queryKey: ["badge-holders", badge?.id],
    queryFn: () => badgesService.getHolders(badge?.id),
    enabled: Boolean(badge?.id && isOpen),
  });

  const handleRevoke = async (reason) => {
    setRevoking(true);
    try {
      await badgesService.revoke(revokeTarget.id, reason, user);
      queryClient.invalidateQueries(["badge-holders", badge?.id]);
      queryClient.invalidateQueries(["badges"]);
      setRevokeTarget(null);
      toast.success("Badge revoked and audit logged.");
    } catch (e) {
      toast.error(e.message || "Failed to revoke badge");
    } finally {
      setRevoking(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 w-96 bg-slate-950 border-l border-slate-800 z-50 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-brand-950/50 border border-brand-800">
              <Users className="w-4 h-4 text-brand-400" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-semibold">Active Holders</p>
              <p className="font-bold text-white text-sm">{badge?.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Holders List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-slate-900/60 animate-pulse" />
            ))
          ) : holders.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p>No active holders for this badge.</p>
            </div>
          ) : (
            holders.map((holder) => (
              <div
                key={holder.id}
                className="flex items-center gap-3 bg-slate-900/60 rounded-xl border border-slate-800 px-4 py-3"
              >
                {holder.worker_avatar ? (
                  <img
                    src={holder.worker_avatar}
                    alt={holder.worker_name}
                    className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center text-slate-400 font-bold text-sm">
                    {holder.worker_name?.[0]}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-white truncate">{holder.worker_name}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{holder.worker_phone}</p>
                  <p className="text-[10px] text-slate-600">Awarded {formatDateTime(holder.awarded_at)}</p>
                  {holder.awarded_by !== "System (Automated Rule)" && (
                    <p className="text-[10px] text-brand-500">by {holder.awarded_by}</p>
                  )}
                </div>
                <button
                  onClick={() => setRevokeTarget(holder)}
                  title="Revoke Badge"
                  className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950/40 border border-transparent hover:border-rose-900/50 transition-all flex-shrink-0"
                >
                  <ShieldOff className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-800">
          <p className="text-xs text-slate-500 text-center">{holders.length} active holder{holders.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        onConfirm={handleRevoke}
        title="Revoke Badge"
        description={`Revoke the ${badge?.name} badge from ${revokeTarget?.worker_name}? This action requires an audit reason.`}
        confirmText="Revoke Badge"
        confirmVariant="danger"
        isLoading={revoking}
      />
    </>
  );
}
