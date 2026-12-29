import React, { useState } from "react";
import { toast } from "sonner";
import {
  X,
  Database,
  CheckCircle2,
  AlertTriangle,
  Copy,
  ExternalLink,
  RefreshCw,
  UploadCloud,
  Check,
  Code2,
} from "lucide-react";
import { marketplaceApi } from "@/services/api/marketplaceApi";

export const SQL_MIGRATION_SNIPPET = `-- ============================================================================
-- PATCH BRO ADMIN WEB PANEL - CATEGORIES & SKILLS AUTO SETUP
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT DEFAULT '',
  icon TEXT DEFAULT 'Zap',
  icon_url TEXT,
  base_fare NUMERIC(10,2) NOT NULL DEFAULT 199.00 CHECK (base_fare >= 0.00),
  platform_fee_percent NUMERIC(5,2) NOT NULL DEFAULT 15.00 CHECK (platform_fee_percent >= 0.00 AND platform_fee_percent <= 100.00),
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 1,
  active_workers_count INTEGER NOT NULL DEFAULT 0,
  base_charge_suggestions JSONB DEFAULT '{"diagnostic_visit": 199, "min_hourly_rate": 350, "emergency_surcharge": 150}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. SKILLS TABLE
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  description TEXT DEFAULT '',
  base_hourly_rate NUMERIC(10,2) NOT NULL DEFAULT 250.00 CHECK (base_hourly_rate >= 0.00),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. INDEXES
CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON public.categories(is_active);
CREATE INDEX IF NOT EXISTS idx_skills_category_id ON public.skills(category_id);
CREATE INDEX IF NOT EXISTS idx_skills_code ON public.skills(code);

-- 4. PERMISSIONS & RLS
GRANT ALL ON public.categories TO anon, authenticated, service_role;
GRANT ALL ON public.skills TO anon, authenticated, service_role;

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "categories_select_policy" ON public.categories;
CREATE POLICY "categories_select_policy" ON public.categories FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "skills_select_policy" ON public.skills;
CREATE POLICY "skills_select_policy" ON public.skills FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "categories_insert_policy" ON public.categories;
CREATE POLICY "categories_insert_policy" ON public.categories FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "categories_update_policy" ON public.categories;
CREATE POLICY "categories_update_policy" ON public.categories FOR UPDATE TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "categories_delete_policy" ON public.categories;
CREATE POLICY "categories_delete_policy" ON public.categories FOR DELETE TO public USING (true);

DROP POLICY IF EXISTS "skills_insert_policy" ON public.skills;
CREATE POLICY "skills_insert_policy" ON public.skills FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "skills_update_policy" ON public.skills;
CREATE POLICY "skills_update_policy" ON public.skills FOR UPDATE TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "skills_delete_policy" ON public.skills;
CREATE POLICY "skills_delete_policy" ON public.skills FOR DELETE TO public USING (true);`;

export function DatabaseSetupModal({
  isOpen,
  onClose,
  dbStatus,
  onRefreshStatus,
  categories = [],
}) {
  const [copied, setCopied] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [verifying, setVerifying] = useState(false);

  if (!isOpen) return null;

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SQL_MIGRATION_SNIPPET);
      setCopied(true);
      toast.success("SQL Table Generation script copied to clipboard!");
      setTimeout(() => setCopied(false), 3000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleVerify = async () => {
    try {
      setVerifying(true);
      await onRefreshStatus();
      toast.success("Database status refreshed");
    } catch (err) {
      toast.error(err.message || "Failed to verify database");
    } finally {
      setVerifying(false);
    }
  };

  const handleSyncToDatabase = async () => {
    try {
      setSyncing(true);
      const res = await marketplaceApi.syncCategoriesToDatabase(categories);
      toast.success(
        `Successfully synced ${res.categoriesInserted} categories and ${res.skillsInserted} skills to the database!`
      );
      await onRefreshStatus();
    } catch (err) {
      toast.error(err.message || "Failed to sync to database");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Database Table Generator & Sync Center
              </h3>
              <p className="text-xs text-slate-400">
                Automate and synchronize Category & Skill tables in Supabase Postgres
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

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Status Overview Card */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                Live Supabase Schema Status
              </span>
              <button
                onClick={handleVerify}
                disabled={verifying}
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${verifying ? "animate-spin" : ""}`} />
                <span>Verify Live Status</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div
                className={`p-3 rounded-lg border flex items-center justify-between ${
                  dbStatus?.categoriesTable
                    ? "bg-emerald-950/20 border-emerald-800/60 text-emerald-300"
                    : "bg-rose-950/20 border-rose-800/60 text-rose-300"
                }`}
              >
                <div className="flex items-center gap-2">
                  {dbStatus?.categoriesTable ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                  )}
                  <div>
                    <span className="text-xs font-bold block">Table: categories</span>
                    <span className="text-[10px] text-slate-400">
                      {dbStatus?.categoriesTable ? "Found in database" : "Missing / Not created yet"}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                    dbStatus?.categoriesTable
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-rose-500/20 text-rose-400"
                  }`}
                >
                  {dbStatus?.categoriesTable ? "READY" : "MISSING"}
                </span>
              </div>

              <div
                className={`p-3 rounded-lg border flex items-center justify-between ${
                  dbStatus?.skillsTable
                    ? "bg-emerald-950/20 border-emerald-800/60 text-emerald-300"
                    : "bg-rose-950/20 border-rose-800/60 text-rose-300"
                }`}
              >
                <div className="flex items-center gap-2">
                  {dbStatus?.skillsTable ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                  )}
                  <div>
                    <span className="text-xs font-bold block">Table: skills</span>
                    <span className="text-[10px] text-slate-400">
                      {dbStatus?.skillsTable ? "Found in database" : "Missing / Not created yet"}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                    dbStatus?.skillsTable
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-rose-500/20 text-rose-400"
                  }`}
                >
                  {dbStatus?.skillsTable ? "READY" : "MISSING"}
                </span>
              </div>
            </div>

            {dbStatus?.isReady ? (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs">
                <span>Both tables are active and receiving real-time CRUD queries!</span>
                <button
                  onClick={handleSyncToDatabase}
                  disabled={syncing}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>{syncing ? "Syncing..." : "Sync All Local Data to DB"}</span>
                </button>
              </div>
            ) : (
              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center justify-between">
                <span>
                  Tables need to be generated in Supabase. Follow the 1-click step below:
                </span>
                <a
                  href="https://supabase.com/dashboard/project/hopysfyqeftrzxigtfad/sql/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 hover:underline shrink-0 ml-2"
                >
                  <span>Open Supabase SQL Editor</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>

          {/* Quick Step Guide */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
              Automatic Table Generation Instructions
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 font-bold text-[10px] inline-flex items-center justify-center">
                  1
                </span>
                <p className="font-semibold text-white">Click "Copy SQL"</p>
                <p className="text-[11px] text-slate-400">
                  Copies the complete schema, RLS policies, and starter seeds.
                </p>
              </div>

              <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 font-bold text-[10px] inline-flex items-center justify-center">
                  2
                </span>
                <p className="font-semibold text-white">Paste in Supabase</p>
                <p className="text-[11px] text-slate-400">
                  Open Supabase SQL Editor and click "Run" to create both tables automatically.
                </p>
              </div>

              <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 font-bold text-[10px] inline-flex items-center justify-center">
                  3
                </span>
                <p className="font-semibold text-white">Click "Verify Status"</p>
                <p className="text-[11px] text-slate-400">
                  The admin panel automatically detects the tables and saves all data.
                </p>
              </div>
            </div>
          </div>

          {/* SQL Snippet Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-amber-400" />
                <span>SQL Table Generation Script (06_categories_and_skills_auto_setup.sql)</span>
              </span>
              <button
                onClick={handleCopySql}
                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-slate-950" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-950" />
                    <span>Copy Complete SQL</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-[11px] text-slate-300 overflow-x-auto max-h-56 leading-relaxed select-all">
              {SQL_MIGRATION_SNIPPET}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950/60 border-t border-slate-800">
          <div className="text-[11px] text-slate-400">
            Migration file saved at:{" "}
            <code className="text-amber-300 font-mono">
              supabase/migrations/06_categories_and_skills_auto_setup.sql
            </code>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              Close
            </button>
            <a
              href="https://supabase.com/dashboard/project/hopysfyqeftrzxigtfad/sql/new"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <span>Go to Supabase</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
export default DatabaseSetupModal;
