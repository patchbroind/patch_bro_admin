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
  ArrowUp,
  ArrowDown,
  Layers,
  Users,
  CheckCircle2,
  XCircle,
  Tag,
  Zap,
  Droplets,
  Hammer,
  Wind,
  Wrench,
  Shield,
  Paintbrush,
  Truck,
  Cpu,
  ChevronRight,
  ChevronDown,
  Sparkles,
} from "lucide-react";

const ICON_PRESETS = [
  { name: "Zap", icon: Zap, label: "Electrical" },
  { name: "Droplets", icon: Droplets, label: "Plumbing" },
  { name: "Hammer", icon: Hammer, label: "Carpentry" },
  { name: "Wind", icon: Wind, label: "HVAC" },
  { name: "Layers", icon: Layers, label: "Masonry" },
  { name: "Wrench", icon: Wrench, label: "Appliances" },
  { name: "Shield", icon: Shield, label: "Security" },
  { name: "Paintbrush", icon: Paintbrush, label: "Painting" },
  { name: "Truck", icon: Truck, label: "Moving" },
  { name: "Cpu", icon: Cpu, label: "Electronics" },
];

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

export function CategoriesSection({
  categories = [],
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onToggleActive,
  onMoveUp,
  onMoveDown,
  onAddSkill,
  onViewCategorySkills,
}) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL"); // ALL, ACTIVE, INACTIVE
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  // Quick Add Form state
  const [quickForm, setQuickForm] = useState({
    name: "",
    slug: "",
    icon: "Zap",
    base_fare: 199,
    platform_fee_percent: 15.0,
    description: "",
    diagnostic_visit: 199,
    min_hourly_rate: 350,
  });

  const handleQuickNameChange = (e) => {
    const name = e.target.value;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setQuickForm((prev) => ({ ...prev, name, slug }));
  };

  const quickAddMutation = useMutation({
    mutationFn: async () => {
      if (!quickForm.name.trim()) throw new Error("Category name is required");
      const payload = {
        name: quickForm.name.trim(),
        slug: quickForm.slug.trim(),
        icon: quickForm.icon,
        description: quickForm.description.trim(),
        base_fare: Number(quickForm.base_fare) || 199,
        platform_fee_percent: Number(quickForm.platform_fee_percent) || 15.0,
        is_active: true,
        base_charge_suggestions: {
          diagnostic_visit: Number(quickForm.diagnostic_visit) || 199,
          min_hourly_rate: Number(quickForm.min_hourly_rate) || 350,
          emergency_surcharge: 150,
        },
      };
      return marketplaceApi.createCategory(payload, user);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["skills"] });
      if (data?.savedToDb) {
        toast.success(`Category "${data.name}" added and saved directly to the database!`);
      } else {
        toast.warning(
          `Category "${data.name}" added to local store! Note: Supabase 'categories' table not initialized yet. Run the 1-click SQL setup to persist directly to cloud database.`
        );
      }
      setQuickForm({
        name: "",
        slug: "",
        icon: "Zap",
        base_fare: 199,
        platform_fee_percent: 15.0,
        description: "",
        diagnostic_visit: 199,
        min_hourly_rate: 350,
      });
      setShowQuickAdd(false);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to add category");
    },
  });

  const filteredCategories = categories.filter((cat) => {
    if (activeFilter === "ACTIVE" && !cat.is_active) return false;
    if (activeFilter === "INACTIVE" && cat.is_active) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchCat =
        cat.name.toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q) ||
        cat.description?.toLowerCase().includes(q);
      const matchSkills = cat.skills?.some(
        (s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
      );
      if (!matchCat && !matchSkills) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Filter and Action Bar */}
      <div className="glass-card p-4 border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories by name, slug or description..."
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>

        {/* Filters and Add Action */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Domains Only</option>
              <option value="INACTIVE">Disabled Domains Only</option>
            </select>
          </div>

          {/* Toggle Inline Quick Add Form */}
          <button
            onClick={() => setShowQuickAdd(!showQuickAdd)}
            className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg transition-all shrink-0 ${
              showQuickAdd
                ? "bg-slate-800 text-slate-200 border border-slate-700"
                : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20"
            }`}
          >
            {showQuickAdd ? (
              <>
                <ChevronDown className="w-4 h-4" />
                <span>Close Quick Add</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>+ Add Category</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Inline Quick Add Category Form Card */}
      {showQuickAdd && (
        <div className="glass-card p-5 border-amber-500/40 bg-slate-900/90 shadow-2xl rounded-2xl animate-fade-in space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Add New Category to Database
                </h3>
                <p className="text-[11px] text-slate-400">
                  Quickly register a new service trade domain in the taxonomy
                </p>
              </div>
            </div>
            <button
              onClick={() => onAddCategory()}
              className="text-xs font-semibold text-amber-400 hover:underline"
            >
              Open Full Modal Editor →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Category Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={quickForm.name}
                onChange={handleQuickNameChange}
                placeholder="e.g. Painting & Polishing"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                URL Slug
              </label>
              <input
                type="text"
                value={quickForm.slug}
                onChange={(e) => setQuickForm({ ...quickForm, slug: e.target.value })}
                placeholder="auto-generated-slug"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-amber-300 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Base Fare (₹)
              </label>
              <input
                type="number"
                min="0"
                value={quickForm.base_fare}
                onChange={(e) => setQuickForm({ ...quickForm, base_fare: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Platform Take-Rate (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={quickForm.platform_fee_percent}
                onChange={(e) =>
                  setQuickForm({ ...quickForm, platform_fee_percent: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Icon Selector Pills */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1.5">
              Select Icon Preset
            </label>
            <div className="flex flex-wrap gap-2">
              {ICON_PRESETS.map((preset) => {
                const IconComponent = preset.icon;
                const isSelected = quickForm.icon === preset.name;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setQuickForm({ ...quickForm, icon: preset.name })}
                    className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 transition-all ${
                      isSelected
                        ? "bg-amber-500 text-slate-950 font-bold border-amber-500 shadow-md shadow-amber-500/20"
                        : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <IconComponent className="w-3.5 h-3.5" />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Description
            </label>
            <input
              type="text"
              value={quickForm.description}
              onChange={(e) => setQuickForm({ ...quickForm, description: e.target.value })}
              placeholder="Brief summary of service scope (e.g. Interior emulsions, waterproofing, wall putty)"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setShowQuickAdd(false)}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => quickAddMutation.mutate()}
              disabled={quickAddMutation.isPending || !quickForm.name.trim()}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2"
            >
              {quickAddMutation.isPending ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Saving to Database...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Save Category to Database</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Categories Cards / Table */}
      {filteredCategories.length === 0 ? (
        <div className="p-12 text-center glass-card border-slate-800 space-y-3">
          <Layers className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-white">No categories found matching criteria.</p>
          <p className="text-xs text-slate-400">Try adjusting your search query or status filter.</p>
          <button
            onClick={() => setShowQuickAdd(true)}
            className="px-4 py-2 mt-2 inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Category</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCategories.map((category, index) => {
            const IconComponent = ICON_COMPONENTS[category.icon] || Zap;
            const skills = category.skills || [];

            return (
              <div
                key={category.id}
                className="glass-card border-slate-800/90 overflow-hidden hover:border-slate-700/80 transition-all duration-200"
              >
                <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Reorder, Icon, Title, Description */}
                  <div className="flex items-start sm:items-center gap-3.5">
                    {/* Reorder Buttons */}
                    <div className="flex flex-col items-center gap-0.5 pt-0.5 sm:pt-0 shrink-0">
                      <button
                        onClick={() => onMoveUp(category.id)}
                        disabled={index === 0}
                        className="p-1 rounded text-slate-500 hover:text-white hover:bg-slate-800 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[10px] font-mono text-slate-500 font-bold">
                        #{category.display_order || index + 1}
                      </span>
                      <button
                        onClick={() => onMoveDown(category.id)}
                        disabled={index === filteredCategories.length - 1}
                        className="p-1 rounded text-slate-500 hover:text-white hover:bg-slate-800 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Icon Avatar */}
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0 overflow-hidden shadow-inner">
                      {category.icon_url ? (
                        <img
                          src={category.icon_url}
                          alt={category.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <IconComponent className="w-6 h-6" />
                      )}
                    </div>

                    {/* Title, Slug & Stats */}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-white tracking-tight">
                          {category.name}
                        </h3>
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-950 text-amber-300/90 border border-slate-800">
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
                      <p className="text-xs text-slate-400 max-w-xl line-clamp-1 sm:line-clamp-2">
                        {category.description || "No trade domain description provided."}
                      </p>
                    </div>
                  </div>

                  {/* Right: Metrics, Pricing, Skills Badge & Actions */}
                  <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 pl-12 sm:pl-16 lg:pl-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-800/60">
                    {/* Pricing Badges */}
                    <div className="flex items-center gap-2 text-xs">
                      <div className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 flex items-center gap-1.5">
                        <span className="text-slate-500 text-[10px] uppercase font-bold">Base:</span>
                        <CurrencyDisplay
                          amount={category.base_fare}
                          className="font-bold text-white font-mono"
                        />
                      </div>
                      <div className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 flex items-center gap-1.5">
                        <span className="text-slate-500 text-[10px] uppercase font-bold">Take-Rate:</span>
                        <span className="font-bold text-amber-400 font-mono">
                          {category.platform_fee_percent}%
                        </span>
                      </div>
                    </div>

                    {/* Skills Count (Clickable to switch tab) */}
                    <button
                      onClick={() => onViewCategorySkills(category.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors group"
                      title="View all skills under this category"
                    >
                      <Tag className="w-3.5 h-3.5 text-amber-400" />
                      <span>{skills.length} skills</span>
                      <ChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    <div className="px-2.5 py-1.5 rounded-xl bg-slate-800/50 border border-slate-800 text-xs text-slate-400 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{category.active_workers_count || 0} techs</span>
                    </div>

                    {/* Active Toggle Switch */}
                    <label
                      className="relative inline-flex items-center cursor-pointer ml-1"
                      title="Toggle active status"
                    >
                      <input
                        type="checkbox"
                        checked={category.is_active}
                        onChange={() => onToggleActive(category.id, !category.is_active)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
                    </label>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1.5 border-l border-slate-800 pl-2">
                      <button
                        onClick={() => onAddSkill(category.id, category.name)}
                        className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 transition-colors"
                        title="Add Child Skill to this Category"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEditCategory(category)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        title="Edit Category Details"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteCategory(category)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Suggested Base Charges Strip */}
                {category.base_charge_suggestions && (
                  <div className="px-5 py-2.5 bg-slate-950/70 border-t border-slate-800/80 flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
                      Default Rates:
                    </span>
                    <span>
                      Diagnostic Visit:{" "}
                      <strong className="text-white font-mono">
                        ₹{category.base_charge_suggestions.diagnostic_visit}
                      </strong>
                    </span>
                    <span>•</span>
                    <span>
                      Suggested Labor:{" "}
                      <strong className="text-white font-mono">
                        ₹{category.base_charge_suggestions.min_hourly_rate}/h
                      </strong>
                    </span>
                    <span>•</span>
                    <span>
                      Emergency Surcharge:{" "}
                      <strong className="text-amber-300 font-mono">
                        +₹{category.base_charge_suggestions.emergency_surcharge}
                      </strong>
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
export default CategoriesSection;
