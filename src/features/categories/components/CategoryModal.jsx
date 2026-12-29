import React, { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/store";
import { toast } from "sonner";
import {
  X,
  UploadCloud,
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
  Database,
  CheckCircle2,
} from "lucide-react";

const ICON_PRESETS = [
  { name: "Zap", icon: Zap, label: "Electrical" },
  { name: "Droplets", icon: Droplets, label: "Plumbing" },
  { name: "Hammer", icon: Hammer, label: "Carpentry" },
  { name: "Wind", icon: Wind, label: "HVAC / AC" },
  { name: "Layers", icon: Layers, label: "Masonry" },
  { name: "Wrench", icon: Wrench, label: "Appliances" },
  { name: "Shield", icon: Shield, label: "Security" },
  { name: "Paintbrush", icon: Paintbrush, label: "Painting" },
  { name: "Truck", icon: Truck, label: "Moving" },
  { name: "Cpu", icon: Cpu, label: "Electronics" },
];

export function CategoryModal({
  isOpen,
  onClose,
  category = null,
  dbStatus = null,
  onOpenDbSetup = null,
}) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const isEditing = Boolean(category);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    icon: "Zap",
    icon_url: "",
    base_fare: 199,
    platform_fee_percent: 15.0,
    is_active: true,
    diagnostic_visit: 199,
    min_hourly_rate: 350,
    emergency_surcharge: 150,
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || "",
        slug: category.slug || "",
        description: category.description || "",
        icon: category.icon || "Zap",
        icon_url: category.icon_url || "",
        base_fare: category.base_fare ?? 199,
        platform_fee_percent: category.platform_fee_percent ?? 15.0,
        is_active: category.is_active ?? true,
        diagnostic_visit: category.base_charge_suggestions?.diagnostic_visit ?? 199,
        min_hourly_rate: category.base_charge_suggestions?.min_hourly_rate ?? 350,
        emergency_surcharge: category.base_charge_suggestions?.emergency_surcharge ?? 150,
      });
    } else {
      setFormData({
        name: "",
        slug: "",
        description: "",
        icon: "Zap",
        icon_url: "",
        base_fare: 199,
        platform_fee_percent: 15.0,
        is_active: true,
        diagnostic_visit: 199,
        min_hourly_rate: 350,
        emergency_surcharge: 150,
      });
    }
  }, [category, isOpen]);

  const handleNameChange = (e) => {
    const name = e.target.value;
    const generatedSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setFormData((prev) => ({
      ...prev,
      name,
      slug: isEditing ? prev.slug : generatedSlug,
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (SVG, PNG, or JPG)");
      return;
    }

    try {
      setUploading(true);
      const publicUrl = await marketplaceApi.uploadCategoryIcon(file);
      setFormData((prev) => ({ ...prev, icon_url: publicUrl }));
      toast.success("Category icon uploaded to storage successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload icon to storage");
    } finally {
      setUploading(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        description: formData.description.trim(),
        icon: formData.icon,
        icon_url: formData.icon_url || null,
        base_fare: Number(formData.base_fare),
        platform_fee_percent: Number(formData.platform_fee_percent),
        is_active: formData.is_active,
        base_charge_suggestions: {
          diagnostic_visit: Number(formData.diagnostic_visit),
          min_hourly_rate: Number(formData.min_hourly_rate),
          emergency_surcharge: Number(formData.emergency_surcharge),
        },
      };

      if (isEditing) {
        return marketplaceApi.updateCategory(category.id, payload, user);
      } else {
        return marketplaceApi.createCategory(payload, user);
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["skills"] });
      if (data?.savedToDb) {
        toast.success(
          isEditing
            ? `Category "${data.name}" updated directly in Supabase database!`
            : `Category "${data.name}" created and saved directly to the database!`
        );
      } else {
        toast.warning(
          `Category "${data?.name || formData.name}" saved! Note: Supabase 'categories' table has not been initialized yet. Run the SQL setup in the top banner to persist to cloud database.`
        );
      }
      onClose();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to save category");
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              {isEditing ? `Edit Category: ${category.name}` : "Create Service Category"}
            </h3>
            <p className="text-xs text-slate-400">
              Configure trade domain, icons, baseline pricing, and suggested labor charges
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Live Database Persistence Indicator */}
          {dbStatus?.categoriesTable ? (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>
                <strong>Live Database Ready:</strong> Category will be written directly to Supabase table{" "}
                <code className="bg-emerald-900/40 px-1 py-0.5 rounded text-[11px]">public.categories</code>.
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 shrink-0 text-amber-400" />
                <span>
                  Table <code className="bg-amber-900/40 px-1 py-0.5 rounded text-[11px]">categories</code> pending initialization in Supabase.
                </span>
              </div>
              {onOpenDbSetup && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDbSetup();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px] shrink-0 hover:bg-amber-400 transition-colors"
                >
                  Setup DB
                </button>
              )}
            </div>
          )}

          {/* Name & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Category Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={handleNameChange}
                placeholder="e.g. Electrical Services"
                required
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                URL Slug <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="e.g. electrical"
                required
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-amber-300 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Service Scope Description
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Scope of work covered under this skilled category..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors resize-none"
            />
          </div>

          {/* Icon & Storage Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Category Icon & Media Asset
            </label>
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-4">
              {/* Preset Icon Grid */}
              <div>
                <span className="text-[11px] text-slate-400 block mb-2 font-medium">
                  Select Preset Icon:
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {ICON_PRESETS.map((item) => {
                    const IconComp = item.icon;
                    const isSelected = formData.icon === item.name;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setFormData({ ...formData, icon: item.name })}
                        className={`p-2.5 rounded-lg border text-center flex flex-col items-center gap-1 transition-all ${
                          isSelected
                            ? "bg-amber-500/20 border-amber-500 text-amber-300"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800"
                        }`}
                      >
                        <IconComp className="w-5 h-5" />
                        <span className="text-[10px] font-medium truncate w-full">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Supabase Storage Upload */}
              <div className="pt-3 border-t border-slate-800">
                <span className="text-[11px] text-slate-400 block mb-2 font-medium">
                  Or Upload Custom Vector/Raster Icon (Supabase Storage Bucket: category-icons):
                </span>
                <div className="flex items-center gap-3">
                  <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-dashed border-slate-700 hover:border-amber-500 text-xs text-slate-300 transition-colors">
                    <UploadCloud className="w-4 h-4 text-amber-400" />
                    <span>{uploading ? "Uploading to Storage..." : "Choose Image (SVG, PNG, WebP)"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                  {formData.icon_url && (
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-slate-700 bg-slate-900 shrink-0">
                      <img
                        src={formData.icon_url}
                        alt="Icon preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Commission */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Base Fare Minimum (₹)
              </label>
              <input
                type="number"
                min="0"
                step="10"
                value={formData.base_fare}
                onChange={(e) => setFormData({ ...formData, base_fare: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Standard diagnostic minimum dispatch rate
              </span>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Platform Take-Rate (%)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.5"
                value={formData.platform_fee_percent}
                onChange={(e) => setFormData({ ...formData, platform_fee_percent: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-amber-400 focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Default platform commission fee
              </span>
            </div>
          </div>

          {/* Base Charge Suggestions */}
          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Base Charge & Labor Rate Suggestions
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              These suggestions are presented to technicians and employers during job creation & job sheet estimation.
            </p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                  Diagnostic Visit (₹)
                </label>
                <input
                  type="number"
                  value={formData.diagnostic_visit}
                  onChange={(e) => setFormData({ ...formData, diagnostic_visit: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                  Min Hourly Rate (₹/h)
                </label>
                <input
                  type="number"
                  value={formData.min_hourly_rate}
                  onChange={(e) => setFormData({ ...formData, min_hourly_rate: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                  Emergency (+₹)
                </label>
                <input
                  type="number"
                  value={formData.emergency_surcharge}
                  onChange={(e) => setFormData({ ...formData, emergency_surcharge: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                />
              </div>
            </div>
          </div>

          {/* Active Status Switch */}
          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
            <div>
              <span className="text-xs font-bold text-white block">Active on Marketplace</span>
              <span className="text-[10px] text-slate-400">
                Inactive categories are hidden from employer booking flows
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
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
            disabled={saveMutation.isPending || !formData.name.trim()}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all"
          >
            {saveMutation.isPending
              ? "Saving Category..."
              : isEditing
              ? "Save Changes"
              : "Create Category"}
          </button>
        </div>
      </div>
    </div>
  );
}
export default CategoryModal;
