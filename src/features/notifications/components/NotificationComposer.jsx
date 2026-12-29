import React, { useState, useMemo } from "react";
import { Bell, Smartphone, Users, Briefcase, Tag, MapPin, User, Clock, Send, CheckCircle } from "lucide-react";

const AUDIENCE_OPTIONS = [
  { value: "ALL", label: "All Users", icon: Users, desc: "Sends to all registered app users (~1,840)" },
  { value: "WORKERS", label: "All Workers", icon: Briefcase, desc: "All verified technicians (~520)" },
  { value: "EMPLOYERS", label: "All Customers", icon: Users, desc: "All registered customers (~1,200)" },
  { value: "BY_CATEGORY", label: "By Category", icon: Tag, desc: "Workers in a specific service category" },
  { value: "BY_CITY", label: "By City", icon: MapPin, desc: "All users in a specific city" },
  { value: "SPECIFIC_USERS", label: "Specific Users", icon: User, desc: "Manually enter user IDs or phone numbers" },
];

const AUDIENCE_COUNTS = {
  ALL: 1840,
  WORKERS: 520,
  EMPLOYERS: 1200,
  BY_CATEGORY: 0,
  BY_CITY: 0,
  SPECIFIC_USERS: 0,
};

const CATEGORY_OPTIONS = ["Electrical", "Plumbing", "Carpentry", "HVAC", "Painting", "Cleaning"];
const CITY_OPTIONS = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"];

export default function NotificationComposer({ onSend, isSending }) {
  const [audience, setAudience] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [specificUsers, setSpecificUsers] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [deepLink, setDeepLink] = useState("/");
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");
  const [sent, setSent] = useState(false);

  const targetedCount = useMemo(() => {
    if (audience === "BY_CATEGORY" && categoryFilter) return 142;
    if (audience === "BY_CITY" && cityFilter) return 380;
    if (audience === "SPECIFIC_USERS") {
      return specificUsers.split(/[\n,]+/).filter((s) => s.trim()).length;
    }
    return AUDIENCE_COUNTS[audience] || 0;
  }, [audience, categoryFilter, cityFilter, specificUsers]);

  const isValid = title.trim() && body.trim() && (!isScheduled || scheduledAt);

  const handleSend = async () => {
    if (!isValid) return;
    const payload = {
      title,
      body,
      audience_type: audience,
      target_filter: {
        ...(audience === "BY_CATEGORY" && { category: categoryFilter }),
        ...(audience === "BY_CITY" && { city: cityFilter }),
        ...(audience === "SPECIFIC_USERS" && {
          user_list: specificUsers.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean),
        }),
      },
      deep_link: deepLink,
      channel: "PUSH",
      scheduled_at: isScheduled ? scheduledAt : null,
      stats: { targeted: targetedCount },
    };
    await onSend(payload);
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setTitle(""); setBody(""); setAudience("ALL");
      setDeepLink("/"); setIsScheduled(false); setScheduledAt("");
      setCategoryFilter(""); setCityFilter(""); setSpecificUsers("");
    }, 2500);
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
        <div className="w-14 h-14 rounded-full bg-emerald-950/50 border border-emerald-800 flex items-center justify-center">
          <CheckCircle className="w-7 h-7 text-emerald-400" />
        </div>
        <h3 className="text-xl font-bold text-white">Notification {isScheduled ? "Scheduled" : "Dispatched"}!</h3>
        <p className="text-sm text-slate-400">
          {isScheduled
            ? `Scheduled for ${new Date(scheduledAt).toLocaleString("en-IN")}`
            : `Push sent to ${targetedCount.toLocaleString()} users via Edge Function`}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Composer Left */}
      <div className="space-y-5">
        {/* Audience */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">Target Audience</label>
          <div className="grid grid-cols-2 gap-2">
            {AUDIENCE_OPTIONS.map(({ value, label, icon: Icon, desc }) => (
              <button
                key={value}
                onClick={() => setAudience(value)}
                className={`text-left px-3 py-2.5 rounded-xl border transition-all ${
                  audience === value
                    ? "bg-brand-950/40 border-brand-700 text-brand-300"
                    : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-600"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-0.5">
                  <Icon className="w-3.5 h-3.5" />
                  <span className="text-xs font-bold">{label}</span>
                </div>
                <p className="text-[10px] opacity-60">{desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Audience Filters */}
        {audience === "BY_CATEGORY" && (
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:outline-none focus:border-brand-600"
          >
            <option value="">— Select Category —</option>
            {CATEGORY_OPTIONS.map((c) => <option key={c}>{c}</option>)}
          </select>
        )}
        {audience === "BY_CITY" && (
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:outline-none focus:border-brand-600"
          >
            <option value="">— Select City —</option>
            {CITY_OPTIONS.map((c) => <option key={c}>{c}</option>)}
          </select>
        )}
        {audience === "SPECIFIC_USERS" && (
          <textarea
            value={specificUsers}
            onChange={(e) => setSpecificUsers(e.target.value)}
            rows={3}
            placeholder="Enter phone numbers or user IDs, one per line or comma-separated…"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs font-mono resize-none focus:outline-none focus:border-brand-600"
          />
        )}

        {/* Title */}
        <div>
          <label className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1">
            <span>Title <span className="text-rose-400">*</span></span>
            <span className={`text-[10px] ${title.length > 60 ? "text-rose-400" : "text-slate-500"}`}>
              {title.length}/60
            </span>
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={60}
            placeholder="e.g. 🌧️ Monsoon Surge: +20% Bonus on Plumbing Jobs"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm focus:outline-none focus:border-brand-600"
          />
        </div>

        {/* Body */}
        <div>
          <label className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1">
            <span>Body Message <span className="text-rose-400">*</span></span>
            <span className={`text-[10px] ${body.length > 200 ? "text-rose-400" : "text-slate-500"}`}>
              {body.length}/200
            </span>
          </label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={200}
            rows={3}
            placeholder="Keep it concise and action-oriented…"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm resize-none focus:outline-none focus:border-brand-600"
          />
        </div>

        {/* Deep Link */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Deep Link (App Route)</label>
          <input
            value={deepLink}
            onChange={(e) => setDeepLink(e.target.value)}
            placeholder="/jobs / /finance/wallet / /promos/weekend"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-brand-400 font-mono text-xs focus:outline-none focus:border-brand-600"
          />
        </div>

        {/* Schedule */}
        <div>
          <label className="flex items-center gap-2.5 cursor-pointer mb-2">
            <input
              type="checkbox"
              checked={isScheduled}
              onChange={(e) => setIsScheduled(e.target.checked)}
              className="accent-brand-500"
            />
            <span className="text-xs font-semibold text-slate-300">
              <Clock className="w-3.5 h-3.5 inline mr-1" />
              Schedule for later
            </span>
          </label>
          {isScheduled && (
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:outline-none focus:border-brand-600"
            />
          )}
        </div>

        {/* Recipient Count + Send */}
        <div className="flex items-center gap-3 pt-2 border-t border-slate-800">
          <div className="flex-1">
            <p className="text-xs text-slate-400">
              Will reach <span className="text-white font-bold">{targetedCount.toLocaleString()}</span> users
            </p>
          </div>
          <button
            onClick={handleSend}
            disabled={isSending || !isValid}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-xs transition-colors shadow-lg shadow-brand-500/20"
          >
            {isSending ? (
              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {isScheduled ? "Schedule" : "Send Now"}
          </button>
        </div>
      </div>

      {/* Live Preview — Mobile Lock Screen */}
      <div className="flex flex-col items-center justify-start pt-4">
        <p className="text-xs text-slate-500 mb-4 uppercase font-semibold tracking-widest">Live Preview</p>
        <MobilePreview title={title} body={body} deepLink={deepLink} />
      </div>
    </div>
  );
}

function MobilePreview({ title, body, deepLink }) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="w-72 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-black border border-slate-700 shadow-2xl overflow-hidden select-none">
      {/* Status Bar */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <span className="text-white text-xs font-semibold">{timeStr}</span>
        <div className="flex items-center gap-1.5">
          <div className="flex gap-0.5">
            {[1, 2, 3, 4].map((b) => (
              <div key={b} className={`w-1 rounded-sm bg-white`} style={{ height: `${b * 3}px` }} />
            ))}
          </div>
          <div className="text-white text-[10px]">📶</div>
          <div className="text-white text-[10px]">🔋</div>
        </div>
      </div>

      {/* Lock Screen Clock */}
      <div className="text-center py-6">
        <p className="text-5xl font-thin text-white tracking-wider">
          {timeStr}
        </p>
        <p className="text-xs text-white/60 mt-1">
          {now.toLocaleDateString("en-IN", { weekday: "long", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Notification Banner */}
      <div className="mx-3 mb-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 p-3">
        <div className="flex items-start gap-2.5">
          {/* App Icon */}
          <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center flex-shrink-0">
            <Bell className="w-4 h-4 text-slate-950" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-0.5">
              <p className="text-[10px] font-semibold text-white/80">PatchBro Admin</p>
              <p className="text-[9px] text-white/40">now</p>
            </div>
            <p className="text-xs font-bold text-white leading-tight truncate">
              {title || "Your notification title…"}
            </p>
            <p className="text-[10px] text-white/70 leading-snug mt-0.5 line-clamp-2">
              {body || "Your notification message will appear here."}
            </p>
            {deepLink && deepLink !== "/" && (
              <p className="text-[9px] text-brand-300 mt-1">Tap to open: {deepLink}</p>
            )}
          </div>
        </div>
      </div>

      {/* Home Indicator */}
      <div className="flex justify-center pb-3">
        <div className="w-24 h-1 bg-white/30 rounded-full" />
      </div>
    </div>
  );
}
