import React, { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import { Award, Zap, Clock, Star, ShieldCheck, AlertCircle } from "lucide-react";

const TIER_OPTIONS = ["BRONZE", "SILVER", "GOLD", "PLATINUM"];
const ICON_OPTIONS = [
  { value: "Zap", label: "Zap ⚡", Icon: Zap },
  { value: "Clock", label: "Clock 🕐", Icon: Clock },
  { value: "Star", label: "Star ⭐", Icon: Star },
  { value: "ShieldCheck", label: "Shield ✅", Icon: ShieldCheck },
  { value: "Award", label: "Award 🏆", Icon: Award },
];

const TIER_COLORS = {
  BRONZE: "text-orange-400 bg-orange-950/40 border-orange-800",
  SILVER: "text-slate-300 bg-slate-800 border-slate-600",
  GOLD: "text-amber-400 bg-amber-950/40 border-amber-800",
  PLATINUM: "text-purple-400 bg-purple-950/40 border-purple-800",
};

const EMPTY = {
  name: "",
  code: "",
  tier: "GOLD",
  icon: "Award",
  color: "amber",
  category: "All",
  description: "",
  is_auto_award: false,
  criteria: "{\n  \"min_rating\": 4.8,\n  \"min_jobs_completed\": 50\n}",
};

export default function BadgeModal({ isOpen, onClose, badge, onSave, isLoading }) {
  const isEdit = Boolean(badge);
  const [form, setForm] = useState(EMPTY);
  const [criteriaError, setCriteriaError] = useState(null);

  useEffect(() => {
    if (badge) {
      setForm({
        ...badge,
        criteria: JSON.stringify(badge.criteria || {}, null, 2),
      });
    } else {
      setForm(EMPTY);
    }
    setCriteriaError(null);
  }, [badge, isOpen]);

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSave = () => {
    let parsedCriteria;
    try {
      parsedCriteria = JSON.parse(form.criteria);
    } catch (e) {
      setCriteriaError("Invalid JSON in criteria field.");
      return;
    }
    onSave({ ...form, criteria: parsedCriteria });
  };

  const selectedIcon = ICON_OPTIONS.find((o) => o.value === form.icon);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Badge Definition" : "Create New Badge"}
      subtitle={isEdit ? `Editing: ${badge?.name}` : "Define criteria for automatic or manual award"}
      size="lg"
      footer={
        <>
          <button onClick={onClose} className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isLoading || !form.name || !form.code}
            className="px-4 py-2 bg-brand-500 hover:bg-brand-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-xs rounded-lg flex items-center gap-2"
          >
            <Award className="w-4 h-4" />
            {isLoading ? "Saving…" : isEdit ? "Save Changes" : "Create Badge"}
          </button>
        </>
      }
    >
      <div className="space-y-5 text-xs">
        {/* Name + Code */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Badge Name <span className="text-rose-400">*</span></label>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="e.g. Master Electrician"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-brand-600"
            />
          </div>
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Code / Slug <span className="text-rose-400">*</span></label>
            <input
              value={form.code}
              onChange={(e) => set("code", e.target.value.toUpperCase().replace(/\s/g, "_"))}
              placeholder="MASTER_ELEC"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-brand-400 font-mono focus:outline-none focus:border-brand-600"
            />
          </div>
        </div>

        {/* Tier + Icon */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-400 font-semibold mb-2">Tier</label>
            <div className="flex gap-2 flex-wrap">
              {TIER_OPTIONS.map((t) => (
                <button
                  key={t}
                  onClick={() => set("tier", t)}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                    form.tier === t ? TIER_COLORS[t] : "text-slate-500 border-slate-700 bg-slate-900 hover:border-slate-500"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-slate-400 font-semibold mb-2">Icon</label>
            <div className="flex gap-2 flex-wrap">
              {ICON_OPTIONS.map(({ value, Icon }) => (
                <button
                  key={value}
                  onClick={() => set("icon", value)}
                  title={value}
                  className={`p-2 rounded-lg border transition-all ${
                    form.icon === value
                      ? "bg-brand-950/50 border-brand-600 text-brand-300"
                      : "bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category + Auto award */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Category</label>
            <input
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              placeholder="All / Electrical / Plumbing…"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-brand-600"
            />
          </div>
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <div
                onClick={() => set("is_auto_award", !form.is_auto_award)}
                className={`w-10 h-5.5 rounded-full border-2 transition-colors relative cursor-pointer ${
                  form.is_auto_award ? "bg-brand-500 border-brand-600" : "bg-slate-800 border-slate-700"
                }`}
              >
                <span
                  className={`absolute top-0.5 w-3.5 h-3.5 bg-white rounded-full shadow transition-transform ${
                    form.is_auto_award ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </div>
              <span className="text-slate-300 font-semibold">Auto-Award via Rule Engine</span>
            </label>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-slate-400 font-semibold mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            rows={2}
            placeholder="Public-facing description shown on worker profiles…"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 resize-none focus:outline-none focus:border-brand-600"
          />
        </div>

        {/* Criteria JSON */}
        <div>
          <label className="block text-slate-400 font-semibold mb-1">
            Criteria (JSON) {form.is_auto_award && <span className="text-amber-400">— required for auto-award</span>}
          </label>
          <textarea
            value={form.criteria}
            onChange={(e) => { set("criteria", e.target.value); setCriteriaError(null); }}
            rows={5}
            className={`w-full px-3 py-2 bg-slate-950 border rounded-lg text-emerald-300 font-mono text-[11px] resize-none focus:outline-none ${
              criteriaError ? "border-rose-700 focus:border-rose-500" : "border-slate-800 focus:border-brand-600"
            }`}
          />
          {criteriaError && (
            <p className="mt-1 text-rose-400 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {criteriaError}
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
