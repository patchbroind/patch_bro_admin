import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY;
const forceMock = import.meta.env.VITE_USE_MOCK_FALLBACK === "true";

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseKey &&
  supabaseUrl !== "https://your-project.supabase.co" &&
  !forceMock
);

export const isSupabaseAvailable = Boolean(
  supabaseUrl &&
  supabaseKey &&
  supabaseUrl !== "https://your-project.supabase.co" &&
  supabaseUrl.startsWith("http")
);

// Fallback placeholder client if keys not provided
export const supabase = createClient(
  supabaseUrl && supabaseUrl.startsWith("http") ? supabaseUrl : "https://dummy-patchbro.supabase.co",
  supabaseKey || "dummy-anon-key-placeholder"
);

/**
 * Log an action to audit_logs table via Supabase or in-memory mock store
 */
export async function logAdminAudit({ action, targetType, targetId, beforeState, afterState, reason, adminUser }) {
  const auditRow = {
    id: `aud-${Date.now()}`,
    admin_id: adminUser?.id || "system",
    admin_name: adminUser?.full_name || "Admin",
    admin_email: adminUser?.email || "admin@patchbro.in",
    action,
    target_type: targetType,
    target_id: targetId,
    before_state: beforeState,
    after_state: afterState,
    reason: reason || "Administrative action executed",
    ip_address: "103.21.244.18",
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      await supabase.from("audit_logs").insert([auditRow]);
    } catch (err) {
      console.error("Failed to write to audit_logs table:", err);
    }
  }

  return auditRow;
}
