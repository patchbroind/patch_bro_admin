import React from "react";
import { usePlatformSettings } from "../hooks/usePlatformSettings";
import PlatformSettingsForm from "../components/PlatformSettingsForm";
import { settingsService } from "@/services/settingsService";
import { useAuthStore } from "@/store";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Sliders, Shield, History } from "lucide-react";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { SuperAdminNav } from "@/components/layout/SuperAdminNav";


export function SettingsPage() {
  const { data: config, isLoading } = usePlatformSettings();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const handleSave = async (formData, reason) => {
    try {
      await settingsService.update(formData, reason, user);
      queryClient.invalidateQueries(["platform-settings"]);
      queryClient.invalidateQueries(["dashboard-stats"]);
      queryClient.invalidateQueries(["audit-logs"]);
      toast.success("Platform parameters updated and immutable audit logged!");
    } catch (e) {
      toast.error(e.message || "Failed to update settings");
    }
  };

  if (isLoading) {
    return <PageSkeleton />;
  }


  return (
    <div className="space-y-6 max-w-5xl">
      {/* Super Admin Top Navigation Bar */}
      <SuperAdminNav activeKey="settings" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              SUPER ADMIN GOVERNANCE
            </span>
            <span className="text-xs text-slate-500 font-mono">Global Configuration Store</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight mt-1">
            Platform Economics & System Parameters
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure marketplace commission, overdraft block rules, 7-weight matching algorithm, cancellation grace windows, and mobile client gating.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
          <History className="w-3.5 h-3.5 text-brand-400" />
          <span>Writes permanent audit trail per change</span>
        </div>
      </div>

      <PlatformSettingsForm initialData={config} onSave={handleSave} />
    </div>
  );
}

export default SettingsPage;
