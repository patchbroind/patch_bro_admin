import React, { useState } from "react";
import CurrencyDisplay from "@/components/common/CurrencyDisplay";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/store";
import { toast } from "sonner";
import {
  Search,
  Filter,
  Plus,
  Edit3,
  Trash2,
  Wrench,
  CheckCircle2,
  XCircle,
  Tag,
  Layers,
  Zap,
  Droplets,
  Hammer,
  Wind,
  Shield,
  Paintbrush,
  Truck,
  Cpu,
  ChevronDown,
  Sparkles,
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

export function SkillsSection({
  categories = [],
  onAddSkill,
  onEditSkill,
  onDeleteSkill,
  onToggleSkillActive,
  selectedCategoryFilter,
  onCategoryFilterChange,
}) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL"); // ALL, ACTIVE, INACTIVE
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  // Quick Add Skill State
  const defaultCatId =
    selectedCategoryFilter !== "ALL"
      ? selectedCategoryFilter
      : categories[0]?.id || "";

  const [quickSkillForm, setQuickSkillForm] = useState({
    category_id: defaultCatId,
    name: "",
    code: "",
    description: "",
    base_hourly_rate: 350,
  });

  const handleQuickSkillNameChange = (e) => {
    const name = e.target.value;
    const catId = quickSkillForm.category_id || categories[0]?.id;
    const cat = categories.find((c) => c.id === catId);
    const prefix = cat?.name ? cat.name.slice(0, 4).toUpperCase() : "SK";
    const codeSuffix = name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 4);

    setQuickSkillForm((prev) => ({
      ...prev,
      name,
      code: `${prefix}-${codeSuffix || "TASK"}`,
    }));
  };

  const handleQuickSkillCategoryChange = (e) => {
    const catId = e.target.value;
    const cat = categories.find((c) => c.id === catId);
    const prefix = cat?.name ? cat.name.slice(0, 4).toUpperCase() : "SK";
    const codeSuffix = quickSkillForm.name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 4);

    setQuickSkillForm((prev) => ({
      ...prev,
      category_id: catId,
      code: `${prefix}-${codeSuffix || "TASK"}`,
    }));
  };

  const quickAddSkillMutation = useMutation({
    mutationFn: async () => {
      const catId = quickSkillForm.category_id || categories[0]?.id;
      if (!catId) throw new Error("Please select a trade domain category");
      if (!quickSkillForm.name.trim()) throw new Error("Skill name is required");

      const payload = {
        name: quickSkillForm.name.trim(),
        code: quickSkillForm.code.trim().toUpperCase(),
        description: quickSkillForm.description.trim(),
        base_hourly_rate: Number(quickSkillForm.base_hourly_rate) || 350,
        is_active: true,
      };

      return marketplaceApi.addSkill(catId, payload, user);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["skills"] });
      toast.success(
        `Skill "${quickSkillForm.name}" added and saved directly to database!`
      );
      setQuickSkillForm({
        category_id:
          selectedCategoryFilter !== "ALL"
            ? selectedCategoryFilter
            : categories[0]?.id || "",
        name: "",
        code: "",
        description: "",
        base_hourly_rate: 350,
      });
      setShowQuickAdd(false);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to add skill");
    },
  });

  // Flatten all skills with category metadata
  const allSkills = categories.flatMap((cat) =>
    (cat.skills || []).map((skill) => ({
      ...skill,
      category_id: cat.id,
      category_name: cat.name,
      category_slug: cat.slug,
      category_icon: cat.icon || "Wrench",
    }))
  );

  // Filter skills
  const filteredSkills = allSkills.filter((skill) => {
    if (selectedCategoryFilter && selectedCategoryFilter !== "ALL") {
      if (skill.category_id !== selectedCategoryFilter) return false;
    }
    if (activeFilter === "ACTIVE" && !skill.is_active) return false;
    if (activeFilter === "INACTIVE" && skill.is_active) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = skill.name.toLowerCase().includes(q);
      const matchCode = skill.code.toLowerCase().includes(q);
      const matchDesc = skill.description?.toLowerCase().includes(q);
      const matchCat = skill.category_name.toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchDesc && !matchCat) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Action & Filter Bar */}
      <div className="glass-card p-4 border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search skills (e.g. ELEC-MCB)..."
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>

        {/* Filters and Add Action */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-between md:justify-end">
          {/* Category Dropdown Filter */}
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedCategoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">All Domains ({categories.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.skills?.length || 0})
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Disabled</option>
            </select>
          </div>

          {/* Inline Quick Add Toggle Button */}
          <button
            onClick={() => {
              if (!showQuickAdd) {
                setQuickSkillForm((prev) => ({
                  ...prev,
                  category_id:
                    selectedCategoryFilter !== "ALL"
                      ? selectedCategoryFilter
                      : categories[0]?.id || "",
                }));
              }
              setShowQuickAdd(!showQuickAdd);
            }}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs flex items-center gap-1.5 border border-amber-500/30 transition-all shrink-0"
          >
            {showQuickAdd ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Close Quick Add</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Quick Add Skill</span>
              </>
            )}
          </button>

          {/* Add Skill Modal Button */}
          <button
            onClick={() =>
              onAddSkill(
                selectedCategoryFilter !== "ALL" ? selectedCategoryFilter : null
              )
            }
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Skill</span>
          </button>
        </div>
      </div>

      {/* Inline Quick Add Skill Form Card */}
      {showQuickAdd && (
        <div className="glass-card p-5 border-amber-500/40 bg-slate-900/95 shadow-2xl rounded-2xl animate-fade-in space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Quick Add Skill to Database (Super Admin)
                </h3>
                <p className="text-[11px] text-slate-400">
                  Register a specialized skill node linked to a parent trade domain
                </p>
              </div>
            </div>
            <button
              onClick={() =>
                onAddSkill(
                  quickSkillForm.category_id ||
                    (selectedCategoryFilter !== "ALL"
                      ? selectedCategoryFilter
                      : null)
                )
              }
              className="text-xs font-semibold text-amber-400 hover:underline"
            >
              Open Full Modal Editor →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Category Select */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Parent Domain <span className="text-rose-400">*</span>
              </label>
              <select
                value={quickSkillForm.category_id}
                onChange={handleQuickSkillCategoryChange}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Skill Name */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Skill Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={quickSkillForm.name}
                onChange={handleQuickSkillNameChange}
                placeholder="e.g. Ceiling Fan Installation"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Skill Code */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Skill Code
              </label>
              <input
                type="text"
                value={quickSkillForm.code}
                onChange={(e) =>
                  setQuickSkillForm({
                    ...quickSkillForm,
                    code: e.target.value.toUpperCase(),
                  })
                }
                placeholder="ELEC-CFI"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-amber-300 placeholder-slate-500 focus:outline-none focus:border-amber-500 uppercase"
              />
            </div>

            {/* Base Hourly Rate */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Hourly Labor Rate (₹)
              </label>
              <input
                type="number"
                min="50"
                value={quickSkillForm.base_hourly_rate}
                onChange={(e) =>
                  setQuickSkillForm({
                    ...quickSkillForm,
                    base_hourly_rate: e.target.value,
                  })
                }
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-emerald-400 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Description & Action */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="w-full sm:flex-1">
              <input
                type="text"
                value={quickSkillForm.description}
                onChange={(e) =>
                  setQuickSkillForm({
                    ...quickSkillForm,
                    description: e.target.value,
                  })
                }
                placeholder="Optional description of technician scope..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setShowQuickAdd(false)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => quickAddSkillMutation.mutate()}
                disabled={
                  quickAddSkillMutation.isPending || !quickSkillForm.name.trim()
                }
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  {quickAddSkillMutation.isPending
                    ? "Saving to DB..."
                    : "Add Skill to Database"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Skills Table */}
      {filteredSkills.length === 0 ? (
        <div className="p-12 text-center glass-card border-slate-800 space-y-3">
          <Wrench className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-white">
            No skills found matching criteria.
          </p>
          <p className="text-xs text-slate-400">
            Try adjusting your search query, selecting a different trade domain, or add a new skill.
          </p>
          <button
            onClick={() =>
              onAddSkill(
                selectedCategoryFilter !== "ALL" ? selectedCategoryFilter : null
              )
            }
            className="px-4 py-2 mt-2 inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Skill to Database</span>
          </button>
        </div>
      ) : (
        <div className="glass-card border-slate-800 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-800/80 bg-slate-900/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Skills Taxonomy Registry
              </span>
              <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                {filteredSkills.length} skills
              </span>
            </div>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              Persisted directly to Postgres{" "}
              <code className="text-amber-400 font-mono">public.skills</code>
            </span>
          </div>

          <div className="divide-y divide-slate-800/60">
            {filteredSkills.map((skill) => {
              const CatIcon = ICON_COMPONENTS[skill.category_icon] || Wrench;
              return (
                <div
                  key={`${skill.category_id}-${skill.id}`}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-900/40 transition-colors"
                >
                  {/* Left: Category Badge & Skill Name */}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-slate-300 text-[11px] font-semibold">
                        <CatIcon className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>{skill.category_name}</span>
                      </span>

                      <span className="font-mono text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        {skill.code}
                      </span>

                      <h4 className="text-sm font-bold text-white tracking-tight">
                        {skill.name}
                      </h4>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                          skill.is_active
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-slate-800 text-slate-500 border border-slate-700"
                        }`}
                      >
                        {skill.is_active ? (
                          <>
                            <CheckCircle2 className="w-2.5 h-2.5" /> Active
                          </>
                        ) : (
                          <>
                            <XCircle className="w-2.5 h-2.5" /> Inactive
                          </>
                        )}
                      </span>
                    </div>

                    {skill.description ? (
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {skill.description}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-600 italic">
                        No description provided.
                      </p>
                    )}
                  </div>

                  {/* Right: Hourly Rate, Toggle & Action Buttons */}
                  <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800/60">
                    <div className="text-left md:text-right">
                      <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
                        Base Labor Rate
                      </span>
                      <CurrencyDisplay
                        amount={skill.base_hourly_rate}
                        className="font-mono text-base font-bold text-emerald-400"
                      />
                      <span className="text-[10px] text-slate-500"> / hour</span>
                    </div>

                    {/* Active Toggle Switch */}
                    <div className="flex flex-col items-center gap-1">
                      <label
                        className="relative inline-flex items-center cursor-pointer"
                        title={
                          skill.is_active
                            ? "Deactivate skill"
                            : "Activate skill"
                        }
                      >
                        <input
                          type="checkbox"
                          checked={skill.is_active}
                          onChange={() =>
                            onToggleSkillActive(
                              skill.category_id,
                              skill.id,
                              !skill.is_active
                            )
                          }
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
                      </label>
                      <span className="text-[9px] text-slate-500 font-mono">
                        {skill.is_active ? "Enabled" : "Disabled"}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 border-l border-slate-800 pl-3">
                      <button
                        onClick={() =>
                          onEditSkill(
                            skill.category_id,
                            skill.category_name,
                            skill
                          )
                        }
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        title="Edit Skill"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteSkill(skill.category_id, skill)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                        title="Delete Skill"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default SkillsSection;
