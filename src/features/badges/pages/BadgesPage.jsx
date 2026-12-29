import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Edit2, Trash2, Users, Award, Zap, Clock, Star, ShieldCheck, CheckCircle } from "lucide-react";
import { badgesService } from "@/services/badgesService";
import { useAuthStore } from "@/store";
import useBadges from "../hooks/useBadges";
import BadgeModal from "../components/BadgeModal";
import AwardBadgeModal from "../components/AwardBadgeModal";
import BadgeHoldersDrawer from "../components/BadgeHoldersDrawer";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { marketplaceApi } from "@/services/api/marketplaceApi";

const TIER_STYLES = {
  BRONZE: { text: "text-orange-400", border: "border-orange-800", bg: "bg-orange-950/30" },
  SILVER: { text: "text-slate-300", border: "border-slate-600", bg: "bg-slate-800/50" },
  GOLD: { text: "text-amber-400", border: "border-amber-800", bg: "bg-amber-950/30" },
  PLATINUM: { text: "text-purple-400", border: "border-purple-800", bg: "bg-purple-950/30" },
};

const ICON_MAP = {
  Zap,
  Clock,
  Star,
  ShieldCheck,
  Award,
};

export function BadgesPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const { data: badges = [], isLoading } = useBadges();

  // Workers for award modal
  const { data: workers = [] } = useQuery({
    queryKey: ["workers"],
    queryFn: () => marketplaceApi.getWorkers(),
  });

  const [modalBadge, setModalBadge] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [awardBadge, setAwardBadge] = useState(null);
  const [holdersBadge, setHoldersBadge] = useState(null);
  const [deleteBadge, setDeleteBadge] = useState(null);
  const [saving, setSaving] = useState(false);
  const [awarding, setAwarding] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (modalBadge) {
        await badgesService.update(modalBadge.id, data, `Updated badge: ${data.name}`, user);
        toast.success("Badge updated successfully.");
      } else {
        await badgesService.create(data, `Created badge: ${data.name}`, user);
        toast.success("Badge created and activated!");
      }
      queryClient.invalidateQueries(["badges"]);
      setModalOpen(false);
      setModalBadge(null);
    } catch (e) {
      toast.error(e.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleAward = async (awardData) => {
    setAwarding(true);
    try {
      await badgesService.award(awardData, user);
      queryClient.invalidateQueries(["badges"]);
      toast.success(`Badge awarded to ${awardData.workerName}!`);
      setAwardBadge(null);
    } catch (e) {
      toast.error(e.message || "Award failed");
    } finally {
      setAwarding(false);
    }
  };

  const handleDelete = async (reason) => {
    setDeleting(true);
    try {
      await badgesService.delete(deleteBadge.id, reason, user);
      queryClient.invalidateQueries(["badges"]);
      toast.success("Badge deleted and all holders revoked.");
      setDeleteBadge(null);
    } catch (e) {
      toast.error(e.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Badge Management</h2>
          <p className="text-xs text-slate-400 mt-1">
            Define badge criteria, award manually, or track auto-awarded holders.
          </p>
        </div>
        <button
          onClick={() => { setModalBadge(null); setModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs transition-colors shadow-lg shadow-brand-500/20"
        >
          <Plus className="w-4 h-4" />
          New Badge
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-4 gap-4">
        <KpiCard
          label="Total Badges"
          value={badges.length}
          color="brand"
          icon={<Award className="w-5 h-5 text-brand-400" />}
        />
        <KpiCard
          label="Auto-Award Badges"
          value={badges.filter((b) => b.is_auto_award).length}
          color="emerald"
          icon={<CheckCircle className="w-5 h-5 text-emerald-400" />}
        />
        <KpiCard
          label="Manual Badges"
          value={badges.filter((b) => !b.is_auto_award).length}
          color="amber"
          icon={<ShieldCheck className="w-5 h-5 text-amber-400" />}
        />
        <KpiCard
          label="Total Active Holders"
          value={badges.reduce((s, b) => s + (b.active_holders_count || 0), 0)}
          color="purple"
          icon={<Users className="w-5 h-5 text-purple-400" />}
        />
      </div>

      {/* Badge Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-56 rounded-xl bg-slate-900/60 border border-slate-800 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map((badge) => (
            <BadgeCard
              key={badge.id}
              badge={badge}
              onEdit={() => { setModalBadge(badge); setModalOpen(true); }}
              onDelete={() => setDeleteBadge(badge)}
              onAward={() => setAwardBadge(badge)}
              onHolders={() => setHoldersBadge(badge)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <BadgeModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setModalBadge(null); }}
        badge={modalBadge}
        onSave={handleSave}
        isLoading={saving}
      />

      <AwardBadgeModal
        isOpen={Boolean(awardBadge)}
        onClose={() => setAwardBadge(null)}
        badge={awardBadge}
        workers={workers}
        onAward={handleAward}
        isLoading={awarding}
      />

      <BadgeHoldersDrawer
        isOpen={Boolean(holdersBadge)}
        onClose={() => setHoldersBadge(null)}
        badge={holdersBadge}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteBadge)}
        onClose={() => setDeleteBadge(null)}
        onConfirm={handleDelete}
        title={`Delete Badge: ${deleteBadge?.name}`}
        description="This will permanently delete the badge definition and revoke it from all current holders. This cannot be undone."
        confirmText="Delete Badge"
        confirmVariant="danger"
        isLoading={deleting}
      />
    </div>
  );
}

function BadgeCard({ badge, onEdit, onDelete, onAward, onHolders }) {
  const IconComp = ICON_MAP[badge.icon] || Award;
  const tier = TIER_STYLES[badge.tier] || TIER_STYLES.GOLD;

  return (
    <div className={`rounded-xl border ${tier.border} ${tier.bg} overflow-hidden flex flex-col`}>
      <div className="p-5 flex-1">
        {/* Icon + Name */}
        <div className="flex items-start gap-3 mb-3">
          <div className={`p-2.5 rounded-xl border ${tier.border} bg-black/20`}>
            <IconComp className={`w-6 h-6 ${tier.text}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className={`font-bold text-sm ${tier.text} truncate`}>{badge.name}</h3>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${tier.text} ${tier.border} bg-black/20`}>
                {badge.tier}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono">{badge.code}</p>
          </div>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed mb-3">{badge.description}</p>

        {/* Meta */}
        <div className="flex items-center gap-3 text-[10px] text-slate-500">
          <span className={badge.is_auto_award ? "text-emerald-400" : "text-amber-400"}>
            {badge.is_auto_award ? "⚙ Auto-Award" : "✋ Manual"}
          </span>
          <span>·</span>
          <span className="text-slate-400">{badge.category}</span>
          <span>·</span>
          <button onClick={onHolders} className={`font-bold ${tier.text} hover:underline`}>
            {badge.active_holders_count || 0} holder{badge.active_holders_count !== 1 ? "s" : ""}
          </button>
        </div>

        {/* Criteria Preview */}
        {badge.criteria && (
          <div className="mt-3 rounded-lg bg-black/30 px-3 py-2 border border-slate-800/60">
            <p className="text-[9px] text-slate-600 uppercase font-semibold mb-1">Criteria</p>
            <pre className="text-[10px] text-emerald-400 font-mono leading-relaxed overflow-x-auto">
              {JSON.stringify(badge.criteria, null, 1).slice(0, 180)}
              {JSON.stringify(badge.criteria, null, 1).length > 180 ? "…" : ""}
            </pre>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 px-4 py-3 border-t border-slate-800/60 bg-black/10">
        <button
          onClick={onAward}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-500/15 border border-brand-700/50 text-brand-300 hover:bg-brand-500/25 text-[10px] font-bold transition-colors"
        >
          <Award className="w-3.5 h-3.5" /> Award
        </button>
        <button
          onClick={onHolders}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-300 hover:border-slate-500 text-[10px] font-bold transition-colors"
        >
          <Users className="w-3.5 h-3.5" /> Holders
        </button>
        <button
          onClick={onEdit}
          className="p-1.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 transition-colors"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onDelete}
          className="p-1.5 rounded-lg bg-rose-950/30 border border-rose-900/50 text-rose-400 hover:bg-rose-950/60 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function KpiCard({ label, value, color, icon }) {
  const colorMap = {
    brand: "bg-brand-950/20 border-brand-900/40",
    emerald: "bg-emerald-950/20 border-emerald-900/40",
    amber: "bg-amber-950/20 border-amber-900/40",
    purple: "bg-purple-950/20 border-purple-900/40",
  };
  return (
    <div className={`rounded-xl border p-4 flex items-center gap-3 ${colorMap[color]}`}>
      {icon}
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-xs text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export default BadgesPage;
