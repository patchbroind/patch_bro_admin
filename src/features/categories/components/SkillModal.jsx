import React, { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/store";
import { toast } from "sonner";
import { X, Wrench, Layers, Database, CheckCircle2 } from "lucide-react";

export function SkillModal({
  isOpen,
  onClose,
  categoryId = null,
  categoryName = "",
  categories = [],
  skill = null,
  dbStatus = null,
  onOpenDbSetup = null,
}) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const isEditing = Boolean(skill);

  const [selectedCatId, setSelectedCatId] = useState(
    categoryId || skill?.category_id || (categories[0]?.id ?? "")
  );

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    base_hourly_rate: 350,
    is_active: true,
  });

  useEffect(() => {
    const targetCatId = categoryId || skill?.category_id || (categories[0]?.id ?? "");
    setSelectedCatId(targetCatId);

    if (skill) {
      setFormData({
        name: skill.name || "",
        code: skill.code || "",
        description: skill.description || "",
        base_hourly_rate: skill.base_hourly_rate ?? 350,
        is_active: skill.is_active ?? true,
      });
    } else {
      setFormData({
        name: "",
        code: "",
        description: "",
        base_hourly_rate: 350,
        is_active: true,
      });
    }
  }, [skill, categoryId, categories, isOpen]);

  const activeCategory =
    categories.find((c) => c.id === selectedCatId) ||
    (categoryId ? { id: categoryId, name: categoryName } : null);

  const handleNameChange = (e) => {
    const name = e.target.value;
    if (!isEditing && !formData.code) {
      const prefix = activeCategory?.name
        ? activeCategory.name.slice(0, 4).toUpperCase()
        : "SK";
      const codeSuffix = name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 4);
      setFormData((prev) => ({
        ...prev,
        name,
        code: `${prefix}-${codeSuffix || "TASK"}`,
      }));
    } else {
      setFormData((prev) => ({ ...prev, name }));
    }
  };

  const handleCategoryChange = (e) => {
    const newCatId = e.target.value;
    setSelectedCatId(newCatId);
    if (!isEditing && formData.name) {
      const newCat = categories.find((c) => c.id === newCatId);
      const prefix = newCat?.name ? newCat.name.slice(0, 4).toUpperCase() : "SK";
      const codeSuffix = formData.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 4);
      setFormData((prev) => ({
        ...prev,
        code: `${prefix}-${codeSuffix || "TASK"}`,
      }));
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const targetCatId = selectedCatId || categoryId;
      if (!targetCatId) {
        throw new Error("Please select a parent category for this skill.");
      }

      const payload = {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        description: formData.description.trim(),
        base_hourly_rate: Number(formData.base_hourly_rate),
        is_active: formData.is_active,
      };

      if (isEditing) {
        return marketplaceApi.updateSkill(targetCatId, skill.id, payload, user);
      } else {
        return marketplaceApi.addSkill(targetCatId, payload, user);
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["skills"] });
      if (data?.savedToDb) {
        toast.success(
          isEditing
            ? `Skill "${data.name}" updated directly in Supabase database!`
            : `Skill "${data.name}" created and saved directly to the database!`
        );
      } else {
        toast.warning(
          `Skill "${data?.name || formData.name}" saved! Note: Supabase 'skills' table not initialized yet. Run the SQL setup in top banner to persist to cloud database.`
        );
      }
      onClose();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to save skill");
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                {isEditing
                  ? `Edit Skill: ${skill.name}`
                  : `Add Skill ${activeCategory?.name ? `to ${activeCategory.name}` : ""}`}
              </h3>
              <p className="text-[11px] text-slate-400">
                Register specialized skilled trade task in database
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          {/* Live Database Persistence Indicator */}
          {dbStatus?.skillsTable ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
              <span>
                <strong>Live Database Ready:</strong> Skill will be saved to{" "}
                <code className="bg-emerald-900/40 px-1 py-0.5 rounded text-[11px]">public.skills</code>.
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
              <div className="flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                <span className="text-[11px]">
                  Table <code className="bg-amber-900/40 px-1 py-0.5 rounded">skills</code> pending in Supabase.
                </span>
              </div>
              {onOpenDbSetup && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDbSetup();
                  }}
                  className="px-2 py-0.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-[10px] shrink-0 hover:bg-amber-400 transition-colors"
                >
                  Setup DB
                </button>
              )}
            </div>
          )}

          {/* Parent Category Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
              <span>
                Parent Trade Domain / Category <span className="text-rose-400">*</span>
              </span>
              {activeCategory && (
                <span className="text-[10px] text-amber-400 font-mono">
                  Slug: /{activeCategory.slug || "domain"}
                </span>
              )}
            </label>

            {categoryId && !isEditing ? (
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-950/70 border border-slate-800 rounded-xl text-xs text-white">
                <Layers className="w-4 h-4 text-amber-400" />
                <span className="font-semibold text-white">{categoryName}</span>
                <span className="text-[10px] text-slate-400 ml-auto">(Assigned Domain)</span>
              </div>
            ) : categories.length > 0 ? (
              <select
                value={selectedCatId}
                onChange={handleCategoryChange}
                disabled={isEditing}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500 transition-colors disabled:opacity-60"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (/{c.slug})
                  </option>
                ))}
              </select>
            ) : (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300">
                ⚠️ No categories exist yet. Please create a Category first before adding skills.
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Skill Task Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={handleNameChange}
              placeholder="e.g. Diverter Cartridge Replacement"
              required
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Skill Code <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value.toUpperCase() })
                }
                placeholder="e.g. PLUMB-DIV"
                required
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-amber-300 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Base Hourly Rate (₹/h)
              </label>
              <input
                type="number"
                min="0"
                step="25"
                value={formData.base_hourly_rate}
                onChange={(e) =>
                  setFormData({ ...formData, base_hourly_rate: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Description & Standard Tasks
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed tasks included in this skill..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors resize-none"
            />
          </div>

          {/* Active Switch */}
          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
            <div>
              <span className="text-xs font-bold text-white block">Active Skill Status</span>
              <span className="text-[10px] text-slate-400">
                Active skills can be selected during job creation
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) =>
                  setFormData({ ...formData, is_active: e.target.checked })
                }
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-950/60 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={saveMutation.isPending}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => saveMutation.mutate()}
            disabled={
              saveMutation.isPending ||
              !formData.name.trim() ||
              !formData.code.trim() ||
              (!selectedCatId && !categoryId)
            }
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5"
          >
            {saveMutation.isPending ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Saving to Database...</span>
              </>
            ) : isEditing ? (
              "Update Skill"
            ) : (
              "Save Skill to Database"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
export default SkillModal;
