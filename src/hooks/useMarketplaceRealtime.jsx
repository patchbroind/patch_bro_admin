import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { useUIStore } from "@/store";
import { toast } from "sonner";
import { Bell, ArrowDownToLine, Scale, Briefcase } from "lucide-react";
import React from "react";

export function useMarketplaceRealtime() {
  const queryClient = useQueryClient();
  const { setPendingWithdrawalsCount, setOpenDisputesCount } = useUIStore();

  useEffect(() => {
    if (isSupabaseConfigured) {
      // 1. Jobs Realtime Channel
      const jobsChannel = supabase
        .channel("realtime-jobs-sub")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "jobs" },
          (payload) => {
            queryClient.invalidateQueries(["jobs"]);
            queryClient.invalidateQueries(["dashboard-stats"]);
            const job = payload.new;
            if (job) {
              toast.info(
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-brand-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white block text-xs">
                      Job #{job.job_code || job.id?.slice(0, 8)} Updated
                    </span>
                    <span className="text-[11px] text-slate-300">
                      Lifecycle state: <strong className="text-amber-300">{job.status}</strong>
                    </span>
                  </div>
                </div>
              );
            }
          }
        )
        .subscribe();

      // 2. Withdrawals Realtime Channel
      const withdrawalsChannel = supabase
        .channel("realtime-withdrawals-sub")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "withdrawals" },
          (payload) => {
            queryClient.invalidateQueries(["withdrawals"]);
            queryClient.invalidateQueries(["wallets"]);
            queryClient.invalidateQueries(["financial-reports"]);
            const wdr = payload.new;
            if (wdr) {
              if (wdr.status === "PENDING") {
                setPendingWithdrawalsCount((prev) => prev + 1);
              }
              toast.info(
                <div className="flex items-center gap-2">
                  <ArrowDownToLine className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white block text-xs">
                      Withdrawal {wdr.status}
                    </span>
                    <span className="text-[11px] text-slate-300">
                      Amount: ₹{wdr.amount} • Worker: {wdr.worker_name || "Technician"}
                    </span>
                  </div>
                </div>
              );
            }
          }
        )
        .subscribe();

      // 3. Disputes Realtime Channel
      const disputesChannel = supabase
        .channel("realtime-disputes-sub")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "disputes" },
          (payload) => {
            queryClient.invalidateQueries(["disputes"]);
            const dispute = payload.new;
            if (dispute) {
              if (dispute.status === "OPEN") {
                setOpenDisputesCount((prev) => prev + 1);
              }
              toast.warning(
                <div className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-rose-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white block text-xs">
                      Dispute #{dispute.id?.slice(0, 8)}: {dispute.status}
                    </span>
                    <span className="text-[11px] text-slate-300">
                      Priority: {dispute.priority || "STANDARD"}
                    </span>
                  </div>
                </div>
              );
            }
          }
        )
        .subscribe();

      // 4. Notifications / Broadcasts Realtime Channel
      const notifsChannel = supabase
        .channel("realtime-notifications-sub")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "notifications" },
          (payload) => {
            queryClient.invalidateQueries(["notifications"]);
            const n = payload.new;
            if (n) {
              toast.info(
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-blue-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white block text-xs">Broadcast Sent</span>
                    <span className="text-[11px] text-slate-300 truncate max-w-[200px] block">
                      {n.title}
                    </span>
                  </div>
                </div>
              );
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(jobsChannel);
        supabase.removeChannel(withdrawalsChannel);
        supabase.removeChannel(disputesChannel);
        supabase.removeChannel(notifsChannel);
      };
    }
  }, [queryClient, setPendingWithdrawalsCount, setOpenDisputesCount]);
}

export default useMarketplaceRealtime;
