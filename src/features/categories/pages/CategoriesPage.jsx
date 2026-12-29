import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/store";
import CategoryTreeItem from "../components/CategoryTreeItem";
import CategoriesSection from "../components/CategoriesSection";
import SkillsSection from "../components/SkillsSection";
import CategoryModal from "../components/CategoryModal";
import SkillModal from "../components/SkillModal";
import DatabaseSetupModal, { SQL_MIGRATION_SNIPPET } from "../components/DatabaseSetupModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { SuperAdminNav } from "@/components/layout/SuperAdminNav";
import { isSuperAdmin } from "@/lib/permissions";
import { toast } from "sonner";

import {
  Plus,
  Layers,
  Wrench,
  Users,
  CheckCircle2,
  Database,
  GitBranch,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  Shield,
  Lock,
} from "lucide-react";

export function CategoriesPage() {
  const queryClient = useQueryClient();
  const { user, role } = useAuthStore();
  const isSuper = isSuperAdmin(role);

  // Active section view: 'categories' | 'skills' | 'tree'
  const [activeSection, setActiveSection] = useState("categories");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("ALL");

  // Modals state
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [targetCategoryId, setTargetCategoryId] = useState(null);
  const [targetCategoryName, setTargetCategoryName] = useState("");
  const [selectedSkill, setSelectedSkill] = useState(null);

  const [dbSetupOpen, setDbSetupOpen] = useState(false);

  // Deletion confirm states
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null); // { type: 'category'|'skill', categoryId, item }

  // Query categories
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () => marketplaceApi.getCategories(),
  });

  // Query database status (checks if categories and skills tables exist in Supabase)
  const { data: dbStatus, refetch: refetchDbStatus } = useQuery({
    queryKey: ["database-status"],
    queryFn: () => marketplaceApi.checkDatabaseStatus(),
    refetchInterval: 30000,
  });

  // Reorder mutation
  const reorderMutation = useMutation({
    mutationFn: (orderedIds) => marketplaceApi.reorderCategories(orderedIds, user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Categories display order updated");
    },
    onError: (err) => toast.error(err.message || "Failed to reorder categories"),
  });

  const handleMoveUp = (categoryId) => {
    const currentIndex = categories.findIndex((c) => c.id === categoryId);
    if (currentIndex <= 0) return;
    const newOrder = [...categories];
    const [moved] = newOrder.splice(currentIndex, 1);
    newOrder.splice(currentIndex - 1, 0, moved);
    reorderMutation.mutate(newOrder.map((c) => c.id));
  };

  const handleMoveDown = (categoryId) => {
    const currentIndex = categories.findIndex((c) => c.id === categoryId);
    if (currentIndex === -1 || currentIndex >= categories.length - 1) return;
    const newOrder = [...categories];
    const [moved] = newOrder.splice(currentIndex, 1);
    newOrder.splice(currentIndex + 1, 0, moved);
    reorderMutation.mutate(newOrder.map((c) => c.id));
  };

  // Toggle Category Active Mutation
  const toggleCategoryMutation = useMutation({
    mutationFn: ({ id, is_active }) =>
      marketplaceApi.updateCategory(id, { is_active }, user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["skills"] });
      toast.success("Category status updated in database");
    },
    onError: (err) => toast.error(err.message || "Failed to update category status"),
  });

  // Toggle Skill Active Mutation
  const toggleSkillMutation = useMutation({
    mutationFn: ({ categoryId, skillId, is_active }) =>
      marketplaceApi.updateSkill(categoryId, skillId, { is_active }, user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["skills"] });
      toast.success("Skill status updated in database");
    },
    onError: (err) => toast.error(err.message || "Failed to update skill status"),
  });

  // Delete Action Handlers
  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete.type === "category") {
        await marketplaceApi.deleteCategory(itemToDelete.item.id, user);
        toast.success(`Category "${itemToDelete.item.name}" deleted from database`);
      } else {
        await marketplaceApi.deleteSkill(itemToDelete.categoryId, itemToDelete.item.id, user);
        toast.success(`Skill "${itemToDelete.item.name}" deleted from database`);
      }
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["skills"] });
    } catch (err) {
      toast.error(err.message || "Failed to delete item");
    } finally {
      setDeleteConfirmOpen(false);
      setItemToDelete(null);
    }
  };

  // Switch to Skills tab focused on a specific category
  const handleViewCategorySkills = (catId) => {
    setSelectedCategoryFilter(catId);
    setActiveSection("skills");
  };

  const handleCopySqlAndOpenSupabase = async () => {
    try {
      await navigator.clipboard.writeText(SQL_MIGRATION_SNIPPET);
      toast.success("SQL script copied! Opening Supabase SQL editor in new tab...");
    } catch {
      toast.info("Opening Supabase SQL editor...");
    }
    window.open("https://supabase.com/dashboard/project/hopysfyqeftrzxigtfad/sql/new", "_blank");
  };

  // Compute Metrics
  const totalCategories = categories.length;
  const activeCategories = categories.filter((c) => c.is_active).length;
  const totalSkills = categories.reduce((acc, c) => acc + (c.skills?.length || 0), 0);
  const totalTechnicians = categories.reduce((acc, c) => acc + (c.active_workers_count || 0), 0);

  if (!isSuper) {
    return (
      <div className="space-y-6">
        <div className="p-8 rounded-2xl bg-slate-900/90 border border-rose-500/30 text-center space-y-4 max-w-lg mx-auto mt-12 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Super Admin Access Only</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Service categories and skills taxonomy configuration, pricing parameters, and database schemas are restricted exclusively to Super Administrators.
          </p>
          <div className="text-[11px] font-mono text-slate-500 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 inline-block">
            Current Role: <span className="text-amber-400 uppercase font-bold">{role || "admin"}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Super Admin Top Navigation Bar */}
      <SuperAdminNav activeKey="categories" />

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40 tracking-wider flex items-center gap-1.5 shadow-sm shadow-amber-500/10">
              <Shield className="w-3 h-3 text-amber-400 shrink-0" />
              SUPER ADMIN GOVERNANCE
            </span>
            <span className="text-xs text-slate-500 font-mono">Service Taxonomy & Rate Cards</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Service Taxonomy & Categories
            </h2>

            {/* Database Status Indicator Badge */}
            <button
              onClick={() => setDbSetupOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                dbStatus?.isReady
                  ? "bg-emerald-950/40 text-emerald-300 border-emerald-800 hover:bg-emerald-950/80"
                  : "bg-amber-950/40 text-amber-300 border-amber-800 hover:bg-amber-950/80 animate-pulse"
              }`}
              title="Click to view database table generator and connection status"
            >
              <Database className="w-3.5 h-3.5" />
              <span>
                {dbStatus?.isReady
                  ? "Database: Tables Live & Connected"
                  : "Database: Table Setup Required"}
              </span>
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-1.5">
            Configure hierarchical trade domains, child skills taxonomy, base pricing rules, and platform take-rates with database persistence.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
          <button
            onClick={() => setDbSetupOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 border border-slate-700 transition-colors"
          >
            <Database className="w-4 h-4 text-amber-400" />
            <span>Database Tables</span>
          </button>

          {activeSection === "skills" ? (
            <button
              onClick={() => {
                setTargetCategoryId(
                  selectedCategoryFilter !== "ALL" ? selectedCategoryFilter : null
                );
                setSelectedSkill(null);
                setSkillModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Skill</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setSelectedCategory(null);
                setCategoryModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Category</span>
            </button>
          )}
        </div>
      </div>

      {/* Database Setup Callout Banner (if tables need generation) */}
      {dbStatus && !dbStatus.isReady && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">
                Database Tables 'categories' and 'skills' need initialization in Supabase
              </h4>
              <p className="text-slate-300 text-[11px] mt-0.5">
                Categories and skills are currently preserved in local cache. To sync them permanently to your live Supabase cloud database, run the 1-click SQL script.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start md:self-center">
            <button
              onClick={handleCopySqlAndOpenSupabase}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>1-Click Copy SQL & Open Supabase</span>
            </button>
            <button
              onClick={() => setDbSetupOpen(true)}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 border border-slate-700 transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-amber-400" />
              <span>View Schema Details</span>
            </button>
            <button
              onClick={() => {
                refetchDbStatus();
                toast.success("Checking database status...");
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              title="Re-check database tables"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* KPI Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setActiveSection("categories")}
          className={`glass-card p-4 border-slate-800 flex items-center gap-3 cursor-pointer hover:border-amber-500/40 transition-all ${
            activeSection === "categories" ? "ring-1 ring-amber-500/40" : ""
          }`}
        >
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Categories</span>
            <p className="text-lg font-bold text-white font-mono mt-0.5">{totalCategories}</p>
          </div>
        </div>

        <div className="glass-card p-4 border-slate-800 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Active Domains</span>
            <p className="text-lg font-bold text-emerald-400 font-mono mt-0.5">
              {activeCategories} / {totalCategories}
            </p>
          </div>
        </div>

        <div
          onClick={() => setActiveSection("skills")}
          className={`glass-card p-4 border-slate-800 flex items-center gap-3 cursor-pointer hover:border-blue-500/40 transition-all ${
            activeSection === "skills" ? "ring-1 ring-blue-500/40" : ""
          }`}
        >
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Child Skills</span>
            <p className="text-lg font-bold text-white font-mono mt-0.5">{totalSkills}</p>
          </div>
        </div>

        <div className="glass-card p-4 border-slate-800 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Registered Techs</span>
            <p className="text-lg font-bold text-white font-mono mt-0.5">{totalTechnicians}</p>
          </div>
        </div>
      </div>

      {/* 2 SEPARATE SECTIONS NAVIGATION TABS */}
      <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
        <button
          onClick={() => setActiveSection("categories")}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
            activeSection === "categories"
              ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
              : "bg-slate-900/60 hover:bg-slate-800 text-slate-300 border border-slate-800"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Section 1: Categories</span>
          <span
            className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] ${
              activeSection === "categories"
                ? "bg-slate-950 text-amber-400"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {totalCategories}
          </span>
        </button>

        <button
          onClick={() => setActiveSection("skills")}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
            activeSection === "skills"
              ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
              : "bg-slate-900/60 hover:bg-slate-800 text-slate-300 border border-slate-800"
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>Section 2: Skills</span>
          <span
            className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] ${
              activeSection === "skills"
                ? "bg-slate-950 text-amber-400"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {totalSkills}
          </span>
        </button>

        <button
          onClick={() => setActiveSection("tree")}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ml-auto sm:ml-0 ${
            activeSection === "tree"
              ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
              : "bg-slate-900/60 hover:bg-slate-800 text-slate-300 border border-slate-800"
          }`}
        >
          <GitBranch className="w-4 h-4" />
          <span className="hidden sm:inline">Combined Hierarchy Tree</span>
          <span className="sm:hidden">Tree</span>
        </button>
      </div>

      {/* Main Section Content */}
      {isLoading ? (
        <TableSkeleton rows={5} cols={4} />
      ) : activeSection === "categories" ? (
        /* SECTION 1: CATEGORIES */
        <CategoriesSection
          categories={categories}
          onAddCategory={() => {
            setSelectedCategory(null);
            setCategoryModalOpen(true);
          }}
          onEditCategory={(cat) => {
            setSelectedCategory(cat);
            setCategoryModalOpen(true);
          }}
          onDeleteCategory={(cat) => {
            setItemToDelete({ type: "category", item: cat });
            setDeleteConfirmOpen(true);
          }}
          onToggleActive={(id, is_active) =>
            toggleCategoryMutation.mutate({ id, is_active })
          }
          onMoveUp={handleMoveUp}
          onMoveDown={handleMoveDown}
          onAddSkill={(catId, catName) => {
            setTargetCategoryId(catId);
            setTargetCategoryName(catName);
            setSelectedSkill(null);
            setSkillModalOpen(true);
          }}
          onViewCategorySkills={handleViewCategorySkills}
        />
      ) : activeSection === "skills" ? (
        /* SECTION 2: SKILLS */
        <SkillsSection
          categories={categories}
          selectedCategoryFilter={selectedCategoryFilter}
          onCategoryFilterChange={setSelectedCategoryFilter}
          onAddSkill={(catId) => {
            setTargetCategoryId(catId);
            setTargetCategoryName(
              categories.find((c) => c.id === catId)?.name || ""
            );
            setSelectedSkill(null);
            setSkillModalOpen(true);
          }}
          onEditSkill={(catId, catName, skill) => {
            setTargetCategoryId(catId);
            setTargetCategoryName(catName);
            setSelectedSkill(skill);
            setSkillModalOpen(true);
          }}
          onDeleteSkill={(catId, skill) => {
            setItemToDelete({ type: "skill", categoryId: catId, item: skill });
            setDeleteConfirmOpen(true);
          }}
          onToggleSkillActive={(catId, skillId, is_active) =>
            toggleSkillMutation.mutate({ categoryId: catId, skillId, is_active })
          }
        />
      ) : (
        /* TAB 3: HIERARCHY TREE VIEW */
        <div className="space-y-4">
          {categories.map((category, index) => (
            <CategoryTreeItem
              key={category.id}
              category={category}
              index={index}
              totalCount={categories.length}
              onEditCategory={(cat) => {
                setSelectedCategory(cat);
                setCategoryModalOpen(true);
              }}
              onDeleteCategory={(cat) => {
                setItemToDelete({ type: "category", item: cat });
                setDeleteConfirmOpen(true);
              }}
              onToggleActive={(id, is_active) =>
                toggleCategoryMutation.mutate({ id, is_active })
              }
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
              onAddSkill={(catId, catName) => {
                setTargetCategoryId(catId);
                setTargetCategoryName(catName);
                setSelectedSkill(null);
                setSkillModalOpen(true);
              }}
              onEditSkill={(catId, catName, skill) => {
                setTargetCategoryId(catId);
                setTargetCategoryName(catName);
                setSelectedSkill(skill);
                setSkillModalOpen(true);
              }}
              onDeleteSkill={(catId, skill) => {
                setItemToDelete({ type: "skill", categoryId: catId, item: skill });
                setDeleteConfirmOpen(true);
              }}
              onToggleSkillActive={(catId, skillId, is_active) =>
                toggleSkillMutation.mutate({ categoryId: catId, skillId, is_active })
              }
            />
          ))}
        </div>
      )}

      {/* Category Create/Edit Modal */}
      <CategoryModal
        isOpen={categoryModalOpen}
        onClose={() => {
          setCategoryModalOpen(false);
          setSelectedCategory(null);
        }}
        category={selectedCategory}
        dbStatus={dbStatus}
        onOpenDbSetup={() => setDbSetupOpen(true)}
      />

      {/* Skill Create/Edit Modal */}
      <SkillModal
        isOpen={skillModalOpen}
        onClose={() => {
          setSkillModalOpen(false);
          setSelectedSkill(null);
          setTargetCategoryId(null);
          setTargetCategoryName("");
        }}
        categoryId={targetCategoryId}
        categoryName={targetCategoryName}
        categories={categories}
        skill={selectedSkill}
        dbStatus={dbStatus}
        onOpenDbSetup={() => setDbSetupOpen(true)}
      />

      {/* Database Auto-Setup & Table Generator Modal */}
      <DatabaseSetupModal
        isOpen={dbSetupOpen}
        onClose={() => setDbSetupOpen(false)}
        dbStatus={dbStatus}
        onRefreshStatus={refetchDbStatus}
        categories={categories}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => {
          setDeleteConfirmOpen(false);
          setItemToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title={
          itemToDelete?.type === "category"
            ? `Delete Category "${itemToDelete?.item?.name}" from Database?`
            : `Delete Skill "${itemToDelete?.item?.name}" from Database?`
        }
        description={
          itemToDelete?.type === "category"
            ? "Are you sure you want to delete this category? All child skills under this domain will also be deleted from the database. This action is irreversible."
            : "Are you sure you want to permanently remove this skill task from the database?"
        }
        confirmText="Delete from Database"
        variant="danger"
      />
    </div>
  );
}
export default CategoriesPage;
