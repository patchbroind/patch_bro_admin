import React, { useState } from "react";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Edit3,
  Trash2,
  Zap,
  Droplets,
  Hammer,
  Wind,
  Layers,
  Wrench,
  Shield,
  Paintbrush,
  Truck,
  Cpu,
  ArrowUp,
  ArrowDown,
  Users,
  CheckCircle2,
  XCircle,
  Tag,
} from "lucide-react";

const ICON_COMPONENTS = {
  Zap,
  Droplets,
  Hammer,
  Wind,
  Layers,
  Wrench,
  Shield,
  Paintbrush,
  Truck,
  Cpu,
};

export function CategoryTreeItem({
  category,
  index,
  totalCount,
  onEditCategory,
  onDeleteCategory,
  onToggleActive,
  onMoveUp,
  onMoveDown,
  onAddSkill,
  onEditSkill,
  onDeleteSkill,
  onToggleSkillActive,
}) {
  const [expanded, setExpanded] = useState(true);
  const IconComponent = ICON_COMPONENTS[category.icon] || Zap;
  const skills = category.skills || [];

  return (
    <div className="glass-card border-slate-800/90 overflow-hidden transition-all duration-200">
      {/* Top Header Node */}
      <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40">
        {/* Left: Reorder, Icon, Title, Badges */}
        <div className="flex items-start sm:items-center gap-3">
          {/* Reorder Buttons */}
          <div className="flex flex-col items-center gap-0.5 pt-0.5 sm:pt-0">
            <button
              onClick={() => onMoveUp(category.id)}
              disabled={index === 0}
              className="p-1 rounded text-slate-500 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              title="Move Up"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-slate-500 font-bold">
              #{category.display_order || index + 1}
            </span>
            <button
              onClick={() => onMoveDown(category.id)}
              disabled={index === totalCount - 1}
              className="p-1 rounded text-slate-500 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              title="Move Down"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Expand Chevron */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title={expanded ? "Collapse Skills" : "Expand Skills"}
          >
            {expanded ? (
              <ChevronDown className="w-4 h-4 text-amber-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {/* Icon Preview */}
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0 overflow-hidden">
            {category.icon_url ? (
              <img
                src={category.icon_url}
                alt={category.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <IconComponent className="w-5 h-5" />
            )}
          </div>

          {/* Title, Slug & Stats */}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-tight">{category.name}</h3>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                /{category.slug}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  category.is_active
                    ? "bg-emerald-950/60 text-emerald-300 border-emerald-800"
                    : "bg-slate-800 text-slate-400 border-slate-700"
                }`}
              >
                {category.is_active ? (
                  <>
                    <CheckCircle2 className="w-2.5 h-2.5" /> Active
                  </>
                ) : (
                  <>
                    <XCircle className="w-2.5 h-2.5" /> Disabled
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-400 line-clamp-1">{category.description}</p>
          </div>
        </div>

        {/* Right: Pricing, Suggestions, Toggles & Actions */}
        <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 pl-12 md:pl-0">
          {/* Base Fare & Platform Fee Badges */}
          <div className="flex items-center gap-2 text-xs">
            <div className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 flex items-center gap-1.5">
              <span className="text-slate-500 text-[10px]">Base Fare:</span>
              <CurrencyDisplay amount={category.base_fare} className="font-bold text-white font-mono" />
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 flex items-center gap-1.5">
              <span className="text-slate-500 text-[10px]">Take-Rate:</span>
              <span className="font-bold text-amber-400 font-mono">
                {category.platform_fee_percent}%
              </span>
            </div>
          </div>

          {/* Counts */}
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-[11px] font-medium text-slate-300">
              <Tag className="w-3 h-3 text-amber-400" />
              {skills.length} skills
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-[11px] font-medium text-slate-300">
              <Users className="w-3 h-3 text-emerald-400" />
              {category.active_workers_count || 0} technicians
            </span>
          </div>

          {/* Quick Active Toggle Switch */}
          <label className="relative inline-flex items-center cursor-pointer ml-1" title="Toggle active status">
            <input
              type="checkbox"
              checked={category.is_active}
              onChange={() => onToggleActive(category.id, !category.is_active)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
          </label>

          {/* Action Buttons */}
          <div className="flex items-center gap-1 border-l border-slate-800 pl-2">
            <button
              onClick={() => onAddSkill(category.id, category.name)}
              className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 transition-colors"
              title="Add Child Skill"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              onClick={() => onEditCategory(category)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Edit Category"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDeleteCategory(category)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
              title="Delete Category"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Suggested Base Charges Strip */}
      {category.base_charge_suggestions && (
        <div className="px-5 py-2 bg-slate-950/70 border-t border-b border-slate-800/80 flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
          <span className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
            Charge Suggestions:
          </span>
          <span>
            Diagnostic Visit:{" "}
            <strong className="text-white">
              ₹{category.base_charge_suggestions.diagnostic_visit}
            </strong>
          </span>
          <span>•</span>
          <span>
            Suggested Labor:{" "}
            <strong className="text-white">
              ₹{category.base_charge_suggestions.min_hourly_rate}/h
            </strong>
          </span>
          <span>•</span>
          <span>
            Emergency Add-on:{" "}
            <strong className="text-amber-300">
              +₹{category.base_charge_suggestions.emergency_surcharge}
            </strong>
          </span>
        </div>
      )}

      {/* Child Skills Tree Section */}
      {expanded && (
        <div className="p-4 sm:p-5 space-y-2.5 bg-slate-950/40">
          <div className="flex items-center justify-between pb-1 border-b border-slate-800/60">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
              Skills Taxonomy ({skills.length})
            </span>
            <button
              onClick={() => onAddSkill(category.id, category.name)}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Skill</span>
            </button>
          </div>

          {skills.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 italic">
              No specific skills configured under this category yet. Click "Add Skill" above to register specialized tasks.
            </div>
          ) : (
            <div className="space-y-2 pt-1">
              {skills.map((skill) => (
                <div
                  key={skill.id}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-all ml-2 sm:ml-4 relative before:absolute before:-left-3 before:top-1/2 before:w-3 before:h-px before:bg-slate-700"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        {skill.code}
                      </span>
                      <span className="text-xs font-semibold text-white">{skill.name}</span>
                      {!skill.is_active && (
                        <span className="text-[9px] font-bold px-1.5 rounded bg-slate-800 text-slate-500 border border-slate-700">
                          Inactive
                        </span>
                      )}
                    </div>
                    {skill.description && (
                      <p className="text-[11px] text-slate-400 line-clamp-1">
                        {skill.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 block">Baseline Rate</span>
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        ₹{skill.base_hourly_rate}/hr
                      </span>
                    </div>

                    {/* Skill Active Toggle */}
                    <label className="relative inline-flex items-center cursor-pointer" title="Toggle skill active">
                      <input
                        type="checkbox"
                        checked={skill.is_active}
                        onChange={() =>
                          onToggleSkillActive(category.id, skill.id, !skill.is_active)
                        }
                        className="sr-only peer"
                      />
                      <div className="w-8 h-4 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-500" />
                    </label>

                    <div className="flex items-center gap-1 border-l border-slate-800 pl-2">
                      <button
                        onClick={() => onEditSkill(category.id, category.name, skill)}
                        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Edit Skill"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteSkill(category.id, skill)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete Skill"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
export default CategoryTreeItem;
