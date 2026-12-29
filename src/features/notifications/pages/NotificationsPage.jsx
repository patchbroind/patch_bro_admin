import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bell, Send, Clock, CheckCircle, Users, Target, BarChart2, AlertCircle } from "lucide-react";
import { notificationsService } from "@/services/notificationsService";
import { useAuthStore } from "@/store";
import { formatDateTime } from "@/lib/formatters";
import NotificationComposer from "../components/NotificationComposer";

const AUDIENCE_LABELS = {
  ALL: "All Users",
  WORKERS: "All Workers",
  EMPLOYERS: "All Customers",
  BY_CATEGORY: "By Category",
  BY_CITY: "By City",
  SPECIFIC_USERS: "Specific Users",
};

const STATUS_STYLES = {
  SENT: { text: "text-emerald-400", border: "border-emerald-800", bg: "bg-emerald-950/30", icon: <CheckCircle className="w-3 h-3" /> },
  SCHEDULED: { text: "text-amber-400", border: "border-amber-800", bg: "bg-amber-950/30", icon: <Clock className="w-3 h-3" /> },
  FAILED: { text: "text-rose-400", border: "border-rose-800", bg: "bg-rose-950/30", icon: <AlertCircle className="w-3 h-3" /> },
};

const TABS = ["composer", "history"];

export function NotificationsPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("composer");
  const [isSending, setIsSending] = useState(false);

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationsService.getAll(),
  });

  const handleSend = async (payload) => {
    setIsSending(true);
    try {
      await notificationsService.send(payload, user);
      queryClient.invalidateQueries(["notifications"]);
      toast.success(
        payload.scheduled_at
          ? "Notification scheduled successfully!"
          : "Push notification dispatched to Flutter apps!"
      );
      setTimeout(() => setActiveTab("history"), 2000);
    } catch (e) {
      toast.error(e.message || "Failed to dispatch notification");
    } finally {
      setIsSending(false);
    }
  };

  const totalSent = notifications.filter((n) => n.status === "SENT").length;
  const totalReach = notifications
    .filter((n) => n.status === "SENT")
    .reduce((s, n) => s + (n.stats?.delivered || 0), 0);
  const avgCtr =
    totalSent > 0
      ? (
          notifications
            .filter((n) => n.status === "SENT")
            .reduce((s, n) => s + ((n.stats?.clicked || 0) / (n.stats?.delivered || 1)), 0) /
          totalSent *
          100
        ).toFixed(1)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Push Notifications</h2>
        <p className="text-xs text-slate-400 mt-1">
          Send operational updates, surge incentives, and announcements to Flutter mobile apps.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Total Sent" value={totalSent} icon={<Send className="w-4 h-4 text-brand-400" />} />
        <KpiCard label="Total Delivered" value={totalReach.toLocaleString()} icon={<CheckCircle className="w-4 h-4 text-emerald-400" />} />
        <KpiCard label="Avg CTR" value={`${avgCtr}%`} icon={<Target className="w-4 h-4 text-sky-400" />} />
        <KpiCard
          label="Scheduled"
          value={notifications.filter((n) => n.status === "SCHEDULED").length}
          icon={<Clock className="w-4 h-4 text-amber-400" />}
        />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-800 pb-0">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-xs font-semibold capitalize border-b-2 transition-all -mb-px ${
              activeTab === tab
                ? "border-brand-500 text-brand-400"
                : "border-transparent text-slate-500 hover:text-slate-300"
            }`}
          >
            {tab === "composer" ? "📤 Compose" : "📋 History"}
          </button>
        ))}
      </div>

      {activeTab === "composer" ? (
        <NotificationComposer onSend={handleSend} isSending={isSending} />
      ) : (
        <NotificationHistory notifications={notifications} isLoading={isLoading} />
      )}
    </div>
  );
}

function NotificationHistory({ notifications, isLoading }) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-slate-900/60 border border-slate-800 animate-pulse" />
        ))}
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="py-20 text-center text-slate-500">
        <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
        <p className="text-sm">No notifications sent yet. Use the Compose tab.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {notifications.map((notif) => (
        <NotifHistoryCard key={notif.id} notif={notif} />
      ))}
    </div>
  );
}

function NotifHistoryCard({ notif }) {
  const style = STATUS_STYLES[notif.status] || STATUS_STYLES.SENT;
  const { stats } = notif;
  const ctr = stats?.delivered > 0
    ? Math.round((stats.clicked / stats.delivered) * 100)
    : 0;

  return (
    <div className={`rounded-xl border ${style.border} ${style.bg} overflow-hidden`}>
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0 pr-3">
            <div className="flex items-center gap-2 mb-1">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${style.text} ${style.border} bg-black/20`}>
                {style.icon} {notif.status}
              </span>
              <span className="text-[10px] text-slate-500">
                {AUDIENCE_LABELS[notif.audience_type] || notif.audience_type}
              </span>
            </div>
            <h4 className="text-sm font-bold text-white truncate">{notif.title}</h4>
            <p className="text-xs text-slate-400 leading-relaxed mt-0.5 line-clamp-2">{notif.body}</p>
          </div>
          <div className="text-right text-[10px] text-slate-500 flex-shrink-0">
            {notif.status === "SCHEDULED" ? (
              <>
                <p className="text-amber-400 font-semibold">Scheduled</p>
                <p>{formatDateTime(notif.scheduled_at)}</p>
              </>
            ) : (
              <>
                <p>Sent by</p>
                <p className="text-slate-300">{notif.sent_by}</p>
                <p className="mt-0.5">{formatDateTime(notif.sent_at)}</p>
              </>
            )}
          </div>
        </div>

        {/* Stats */}
        {notif.status === "SENT" && stats && (
          <div className="grid grid-cols-4 gap-3 pt-2 mt-2 border-t border-slate-800/60">
            <StatCell label="Targeted" value={stats.targeted?.toLocaleString()} />
            <StatCell label="Delivered" value={stats.delivered?.toLocaleString()} color="emerald" />
            <StatCell label="Clicked" value={stats.clicked?.toLocaleString()} color="sky" />
            <StatCell label="CTR" value={`${ctr}%`} color={ctr >= 30 ? "emerald" : "amber"} />
          </div>
        )}
      </div>
    </div>
  );
}

function StatCell({ label, value, color }) {
  const colorMap = {
    emerald: "text-emerald-400",
    sky: "text-sky-400",
    amber: "text-amber-400",
    rose: "text-rose-400",
  };
  return (
    <div className="text-center">
      <p className={`text-sm font-bold ${colorMap[color] || "text-white"}`}>{value}</p>
      <p className="text-[10px] text-slate-500">{label}</p>
    </div>
  );
}

function KpiCard({ label, value, icon }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 flex items-center gap-3">
      <div className="p-2 rounded-lg bg-slate-800/50">{icon}</div>
      <div>
        <p className="text-xl font-bold text-white">{value}</p>
        <p className="text-xs text-slate-500">{label}</p>
      </div>
    </div>
  );
}

export default NotificationsPage;
