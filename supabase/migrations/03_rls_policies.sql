-- ============================================================================
-- PATCH BRO ADMIN WEB PANEL - DATABASE MIGRATION
-- File 03: ROW LEVEL SECURITY (RLS) POLICIES & IMMUTABILITY TRIGGERS
-- Description: Enforces admin read-all, super_admin write isolation on sensitive
--              tables, permission-gated admin updates, and append-only immutability
--              triggers on confirmed job sheets and dispute job evidence.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. SECURITY HELPER FUNCTIONS
-- ----------------------------------------------------------------------------

-- Check if current authenticated user is an active administrator
CREATE OR REPLACE FUNCTION auth_is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users
    WHERE id = auth.uid()
      AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Check if current authenticated user is a super_admin
CREATE OR REPLACE FUNCTION auth_is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users
    WHERE id = auth.uid()
      AND role = 'super_admin'
      AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Check if admin holds a specific permission (super_admin bypasses all)
CREATE OR REPLACE FUNCTION auth_has_permission(required_perm admin_permission)
RETURNS BOOLEAN AS $$
BEGIN
  IF auth_is_super_admin() THEN
    RETURN true;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM admin_permissions
    WHERE admin_id = auth.uid()
      AND permission = required_perm
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ----------------------------------------------------------------------------
-- 2. ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- ----------------------------------------------------------------------------
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE worker_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE employer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE worker_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE worker_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_sheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_sheet_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE worker_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 3. GLOBAL ADMIN READ ACCESS (Admins can read all operational data)
-- ----------------------------------------------------------------------------
CREATE POLICY "admins_read_profiles" ON profiles FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_worker_profiles" ON worker_profiles FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_employer_profiles" ON employer_profiles FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_admin_users" ON admin_users FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_admin_permissions" ON admin_permissions FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_categories" ON categories FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_skills" ON skills FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_worker_skills" ON worker_skills FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_worker_availability" ON worker_availability FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_jobs" ON jobs FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_job_invitations" ON job_invitations FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_job_sheets" ON job_sheets FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_job_sheet_items" ON job_sheet_items FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_job_evidence" ON job_evidence FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_payments" ON payments FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_wallets" ON wallets FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_wallet_transactions" ON wallet_transactions FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_withdrawals" ON withdrawals FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_wallet_blocks" ON wallet_blocks FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_disputes" ON disputes FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_reviews" ON reviews FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_badges" ON badges FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_worker_badges" ON worker_badges FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_notifications" ON notifications FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_platform_config" ON platform_config FOR SELECT TO authenticated USING (auth_is_admin());
CREATE POLICY "admins_read_audit_logs" ON audit_logs FOR SELECT TO authenticated USING (auth_is_admin() AND (auth_is_super_admin() OR auth_has_permission('view_audit_logs')));

-- ----------------------------------------------------------------------------
-- 4. SUPER ADMIN EXCLUSIVE WRITE POLICIES
-- ----------------------------------------------------------------------------
-- Only super_admin can create, update, or suspend other admin accounts
CREATE POLICY "super_admin_manage_admin_users" ON admin_users
  FOR ALL TO authenticated
  USING (auth_is_super_admin())
  WITH CHECK (auth_is_super_admin());

-- Only super_admin can grant or revoke RBAC permissions
CREATE POLICY "super_admin_manage_admin_permissions" ON admin_permissions
  FOR ALL TO authenticated
  USING (auth_is_super_admin())
  WITH CHECK (auth_is_super_admin());

-- Only super_admin can modify platform configuration parameters
CREATE POLICY "super_admin_manage_platform_config" ON platform_config
  FOR ALL TO authenticated
  USING (auth_is_super_admin())
  WITH CHECK (auth_is_super_admin());

-- ----------------------------------------------------------------------------
-- 5. PERMISSION-GATED ADMIN WRITE POLICIES
-- ----------------------------------------------------------------------------

-- Workers: Requires manage_workers or manage_verifications
CREATE POLICY "admin_update_worker_profiles" ON worker_profiles
  FOR UPDATE TO authenticated
  USING (auth_has_permission('manage_workers') OR auth_has_permission('manage_verifications'))
  WITH CHECK (auth_has_permission('manage_workers') OR auth_has_permission('manage_verifications'));

-- Employers: Requires manage_employers
CREATE POLICY "admin_update_employer_profiles" ON employer_profiles
  FOR UPDATE TO authenticated
  USING (auth_has_permission('manage_employers'))
  WITH CHECK (auth_has_permission('manage_employers'));

-- Jobs & Invitations: Requires manage_jobs
CREATE POLICY "admin_manage_jobs" ON jobs
  FOR UPDATE TO authenticated
  USING (auth_has_permission('manage_jobs'))
  WITH CHECK (auth_has_permission('manage_jobs'));

CREATE POLICY "admin_manage_job_invitations" ON job_invitations
  FOR ALL TO authenticated
  USING (auth_has_permission('manage_jobs'))
  WITH CHECK (auth_has_permission('manage_jobs'));

-- Job Sheets: Requires manage_jobsheets
CREATE POLICY "admin_update_job_sheets" ON job_sheets
  FOR UPDATE TO authenticated
  USING (auth_has_permission('manage_jobsheets'))
  WITH CHECK (auth_has_permission('manage_jobsheets'));

CREATE POLICY "admin_manage_job_sheet_items" ON job_sheet_items
  FOR ALL TO authenticated
  USING (auth_has_permission('manage_jobsheets'))
  WITH CHECK (auth_has_permission('manage_jobsheets'));

-- Categories & Skills: Requires manage_platform_config or super_admin
CREATE POLICY "admin_manage_categories" ON categories
  FOR ALL TO authenticated
  USING (auth_has_permission('manage_platform_config'))
  WITH CHECK (auth_has_permission('manage_platform_config'));

CREATE POLICY "admin_manage_skills" ON skills
  FOR ALL TO authenticated
  USING (auth_has_permission('manage_platform_config'))
  WITH CHECK (auth_has_permission('manage_platform_config'));

-- Disputes Mediation: Requires manage_disputes
CREATE POLICY "admin_manage_disputes" ON disputes
  FOR UPDATE TO authenticated
  USING (auth_has_permission('manage_disputes'))
  WITH CHECK (auth_has_permission('manage_disputes'));

-- Withdrawals Payout Queue: Requires manage_withdrawals
CREATE POLICY "admin_manage_withdrawals" ON withdrawals
  FOR UPDATE TO authenticated
  USING (auth_has_permission('manage_withdrawals'))
  WITH CHECK (auth_has_permission('manage_withdrawals'));

-- Wallets & Wallet Blocks: Requires manage_wallets
CREATE POLICY "admin_manage_wallets" ON wallets
  FOR UPDATE TO authenticated
  USING (auth_has_permission('manage_wallets'))
  WITH CHECK (auth_has_permission('manage_wallets'));

CREATE POLICY "admin_manage_wallet_blocks" ON wallet_blocks
  FOR ALL TO authenticated
  USING (auth_has_permission('manage_wallets') OR auth_has_permission('manage_workers'))
  WITH CHECK (auth_has_permission('manage_wallets') OR auth_has_permission('manage_workers'));

-- Reviews Moderation: Requires manage_reviews
CREATE POLICY "admin_manage_reviews" ON reviews
  FOR UPDATE TO authenticated
  USING (auth_has_permission('manage_reviews'))
  WITH CHECK (auth_has_permission('manage_reviews'));

-- Badges & Worker Badges: Requires manage_badges
CREATE POLICY "admin_manage_badges" ON badges
  FOR ALL TO authenticated
  USING (auth_has_permission('manage_badges'))
  WITH CHECK (auth_has_permission('manage_badges'));

CREATE POLICY "admin_manage_worker_badges" ON worker_badges
  FOR ALL TO authenticated
  USING (auth_has_permission('manage_badges'))
  WITH CHECK (auth_has_permission('manage_badges'));

-- Notifications Broadcast: Requires manage_notifications
CREATE POLICY "admin_send_notifications" ON notifications
  FOR INSERT TO authenticated
  WITH CHECK (auth_has_permission('manage_notifications'));

-- Audit Logs: Append-only insert by authenticated admins; no updates or deletes permitted
CREATE POLICY "admin_insert_audit_logs" ON audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (auth_is_admin());

-- ----------------------------------------------------------------------------
-- 6. IMMUTABILITY TRIGGERS
-- ----------------------------------------------------------------------------

-- Trigger 1: Immutability on Confirmed Job Sheets
CREATE OR REPLACE FUNCTION enforce_confirmed_job_sheet_immutability()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.is_confirmed = true THEN
    -- Prevent modification of locked contractual terms
    IF NEW.is_confirmed != OLD.is_confirmed OR
       NEW.job_id != OLD.job_id OR
       NEW.worker_id != OLD.worker_id OR
       NEW.base_amount != OLD.base_amount THEN
      RAISE EXCEPTION 'Integrity Violation: Confirmed job sheets and base items are legally immutable.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_confirmed_job_sheet_immutability ON job_sheets;
CREATE TRIGGER trg_confirmed_job_sheet_immutability
  BEFORE UPDATE ON job_sheets
  FOR EACH ROW EXECUTE FUNCTION enforce_confirmed_job_sheet_immutability();

-- Prevent deletion of confirmed job sheets
CREATE OR REPLACE FUNCTION prevent_confirmed_job_sheet_deletion()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.is_confirmed = true THEN
    RAISE EXCEPTION 'Integrity Violation: Confirmed job sheets cannot be deleted from system history.';
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_confirmed_job_sheet_deletion ON job_sheets;
CREATE TRIGGER trg_prevent_confirmed_job_sheet_deletion
  BEFORE DELETE ON job_sheets
  FOR EACH ROW EXECUTE FUNCTION prevent_confirmed_job_sheet_deletion();

-- Trigger 2: Immutability on Job Evidence Media Proof
CREATE OR REPLACE FUNCTION enforce_job_evidence_immutability()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Compliance Violation: Job evidence and media proof are write-once and strictly immutable.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_job_evidence_immutable_update ON job_evidence;
CREATE TRIGGER trg_job_evidence_immutable_update
  BEFORE UPDATE ON job_evidence
  FOR EACH ROW EXECUTE FUNCTION enforce_job_evidence_immutability();

DROP TRIGGER IF EXISTS trg_job_evidence_immutable_delete ON job_evidence;
CREATE TRIGGER trg_job_evidence_immutable_delete
  BEFORE DELETE ON job_evidence
  FOR EACH ROW EXECUTE FUNCTION enforce_job_evidence_immutability();
