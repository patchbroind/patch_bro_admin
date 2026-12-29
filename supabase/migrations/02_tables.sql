-- ============================================================================
-- PATCH BRO ADMIN WEB PANEL - DATABASE MIGRATION
-- File 02: TABLES, CONSTRAINTS, INDEXES & TRIGGERS
-- Description: Complete 26-table relational schema for the Patch Bro marketplace.
--              Includes foreign keys, check constraints, indexes on every FK,
--              status column, and created_at column, plus updated_at triggers.
-- ============================================================================

-- Reusable timestamp updater function
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ----------------------------------------------------------------------------
-- 1. PROFILES (Base user account table linked to Supabase Auth)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'worker',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'banned', 'pending')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON profiles(created_at);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 2. WORKER_PROFILES (Skilled technician operational record)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS worker_profiles (
  id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  verification_status verification_status NOT NULL DEFAULT 'pending',
  id_document_type TEXT CHECK (id_document_type IN ('aadhaar', 'driving_license', 'voter_id', 'passport')),
  id_document_number TEXT,
  id_document_url TEXT,
  address TEXT,
  city TEXT NOT NULL DEFAULT 'Bengaluru',
  state TEXT NOT NULL DEFAULT 'Karnataka',
  pincode TEXT,
  experience_years NUMERIC(4,1) NOT NULL DEFAULT 0.0 CHECK (experience_years >= 0),
  bio TEXT,
  rating_avg NUMERIC(3,2) NOT NULL DEFAULT 5.00 CHECK (rating_avg >= 0.00 AND rating_avg <= 5.00),
  jobs_completed_count INT NOT NULL DEFAULT 0 CHECK (jobs_completed_count >= 0),
  is_available BOOLEAN NOT NULL DEFAULT true,
  is_blocked BOOLEAN NOT NULL DEFAULT false,
  block_reason TEXT,
  blocked_at TIMESTAMPTZ,
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_worker_profiles_verification_status ON worker_profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_worker_profiles_verified_by ON worker_profiles(verified_by);
CREATE INDEX IF NOT EXISTS idx_worker_profiles_city ON worker_profiles(city);
CREATE INDEX IF NOT EXISTS idx_worker_profiles_is_available ON worker_profiles(is_available);
CREATE INDEX IF NOT EXISTS idx_worker_profiles_is_blocked ON worker_profiles(is_blocked);
CREATE INDEX IF NOT EXISTS idx_worker_profiles_created_at ON worker_profiles(created_at);

DROP TRIGGER IF EXISTS trg_worker_profiles_updated_at ON worker_profiles;
CREATE TRIGGER trg_worker_profiles_updated_at
  BEFORE UPDATE ON worker_profiles
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 3. EMPLOYER_PROFILES (Customer & Commercial booker record)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS employer_profiles (
  id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  company_name TEXT,
  gstin TEXT,
  address TEXT,
  city TEXT NOT NULL DEFAULT 'Bengaluru',
  state TEXT NOT NULL DEFAULT 'Karnataka',
  pincode TEXT,
  rating_avg NUMERIC(3,2) NOT NULL DEFAULT 5.00 CHECK (rating_avg >= 0.00 AND rating_avg <= 5.00),
  total_spent NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (total_spent >= 0.00),
  jobs_posted_count INT NOT NULL DEFAULT 0 CHECK (jobs_posted_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_employer_profiles_city ON employer_profiles(city);
CREATE INDEX IF NOT EXISTS idx_employer_profiles_created_at ON employer_profiles(created_at);

DROP TRIGGER IF EXISTS trg_employer_profiles_updated_at ON employer_profiles;
CREATE TRIGGER trg_employer_profiles_updated_at
  BEFORE UPDATE ON employer_profiles
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 4. ADMIN_USERS (Internal Staff & Operational Administrators)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'inactive')),
  department TEXT,
  phone TEXT,
  last_login_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_users_role ON admin_users(role);
CREATE INDEX IF NOT EXISTS idx_admin_users_status ON admin_users(status);
CREATE INDEX IF NOT EXISTS idx_admin_users_created_by ON admin_users(created_by);
CREATE INDEX IF NOT EXISTS idx_admin_users_created_at ON admin_users(created_at);

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON admin_users
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 5. ADMIN_PERMISSIONS (Granular Capability Assignments)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  permission admin_permission NOT NULL,
  granted_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_admin_permission UNIQUE (admin_id, permission)
);

CREATE INDEX IF NOT EXISTS idx_admin_permissions_admin_id ON admin_permissions(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_permissions_permission ON admin_permissions(permission);
CREATE INDEX IF NOT EXISTS idx_admin_permissions_granted_by ON admin_permissions(granted_by);
CREATE INDEX IF NOT EXISTS idx_admin_permissions_created_at ON admin_permissions(created_at);

-- ----------------------------------------------------------------------------
-- 6. CATEGORIES (Service Domains: Plumbing, Electrical, Carpentry, etc.)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon_url TEXT,
  base_fare NUMERIC(10,2) NOT NULL DEFAULT 199.00 CHECK (base_fare >= 0.00),
  platform_fee_percent NUMERIC(5,2) NOT NULL DEFAULT 15.00 CHECK (platform_fee_percent >= 0.00 AND platform_fee_percent <= 100.00),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_is_active ON categories(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_created_at ON categories(created_at);

DROP TRIGGER IF EXISTS trg_categories_updated_at ON categories;
CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 7. SKILLS (Specific Tasks within Categories: Pipe fitting, MCB repair)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  base_hourly_rate NUMERIC(10,2) NOT NULL DEFAULT 250.00 CHECK (base_hourly_rate >= 0.00),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skills_category_id ON skills(category_id);
CREATE INDEX IF NOT EXISTS idx_skills_is_active ON skills(is_active);
CREATE INDEX IF NOT EXISTS idx_skills_created_at ON skills(created_at);

DROP TRIGGER IF EXISTS trg_skills_updated_at ON skills;
CREATE TRIGGER trg_skills_updated_at
  BEFORE UPDATE ON skills
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 8. WORKER_SKILLS (Mapping Workers to Verified Skills)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS worker_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  experience_years NUMERIC(4,1) NOT NULL DEFAULT 1.0 CHECK (experience_years >= 0.0),
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_worker_skill UNIQUE (worker_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_worker_skills_worker_id ON worker_skills(worker_id);
CREATE INDEX IF NOT EXISTS idx_worker_skills_skill_id ON worker_skills(skill_id);
CREATE INDEX IF NOT EXISTS idx_worker_skills_created_at ON worker_skills(created_at);

-- ----------------------------------------------------------------------------
-- 9. WORKER_AVAILABILITY (Weekly Shift Schedules)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS worker_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_availability_times CHECK (end_time > start_time)
);

CREATE INDEX IF NOT EXISTS idx_worker_availability_worker_id ON worker_availability(worker_id);
CREATE INDEX IF NOT EXISTS idx_worker_availability_day_of_week ON worker_availability(day_of_week);
CREATE INDEX IF NOT EXISTS idx_worker_availability_created_at ON worker_availability(created_at);

-- ----------------------------------------------------------------------------
-- 10. JOBS (Marketplace Service Requests across 13 Lifecycle States)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_number TEXT UNIQUE NOT NULL,
  employer_id UUID NOT NULL REFERENCES employer_profiles(id) ON DELETE RESTRICT,
  worker_id UUID REFERENCES worker_profiles(id) ON DELETE SET NULL,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  description TEXT,
  status job_status NOT NULL DEFAULT 'draft',
  address TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Bengaluru',
  pincode TEXT NOT NULL,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  scheduled_at TIMESTAMPTZ NOT NULL,
  estimated_hours NUMERIC(4,1) NOT NULL DEFAULT 1.0 CHECK (estimated_hours > 0.0),
  estimated_total NUMERIC(10,2) NOT NULL CHECK (estimated_total >= 0.00),
  final_total NUMERIC(10,2) CHECK (final_total >= 0.00),
  platform_fee_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (platform_fee_amount >= 0.00),
  worker_payout_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (worker_payout_amount >= 0.00),
  cancellation_reason TEXT,
  cancelled_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  cancelled_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_jobs_employer_id ON jobs(employer_id);
CREATE INDEX IF NOT EXISTS idx_jobs_worker_id ON jobs(worker_id);
CREATE INDEX IF NOT EXISTS idx_jobs_category_id ON jobs(category_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_cancelled_by ON jobs(cancelled_by);
CREATE INDEX IF NOT EXISTS idx_jobs_scheduled_at ON jobs(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON jobs(created_at);

DROP TRIGGER IF EXISTS trg_jobs_updated_at ON jobs;
CREATE TRIGGER trg_jobs_updated_at
  BEFORE UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 11. JOB_INVITATIONS (Worker Dispatch Requests & Acceptance Timers)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS job_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  status invitation_status NOT NULL DEFAULT 'pending',
  distance_km NUMERIC(5,2) CHECK (distance_km >= 0.00),
  expires_at TIMESTAMPTZ NOT NULL,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_job_invitations_job_id ON job_invitations(job_id);
CREATE INDEX IF NOT EXISTS idx_job_invitations_worker_id ON job_invitations(worker_id);
CREATE INDEX IF NOT EXISTS idx_job_invitations_status ON job_invitations(status);
CREATE INDEX IF NOT EXISTS idx_job_invitations_expires_at ON job_invitations(expires_at);
CREATE INDEX IF NOT EXISTS idx_job_invitations_created_at ON job_invitations(created_at);

DROP TRIGGER IF EXISTS trg_job_invitations_updated_at ON job_invitations;
CREATE TRIGGER trg_job_invitations_updated_at
  BEFORE UPDATE ON job_invitations
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 12. JOB_SHEETS (Electronic Work Order & OTP Confirmation Ledger)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS job_sheets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID UNIQUE NOT NULL REFERENCES jobs(id) ON DELETE RESTRICT,
  worker_id UUID NOT NULL REFERENCES worker_profiles(id) ON DELETE RESTRICT,
  is_confirmed BOOLEAN NOT NULL DEFAULT false,
  confirmed_at TIMESTAMPTZ,
  otp_code TEXT,
  otp_verified_at TIMESTAMPTZ,
  base_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (base_amount >= 0.00),
  additional_work_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (additional_work_amount >= 0.00),
  total_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (total_amount >= 0.00),
  worker_notes TEXT,
  employer_signature_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_job_sheets_job_id ON job_sheets(job_id);
CREATE INDEX IF NOT EXISTS idx_job_sheets_worker_id ON job_sheets(worker_id);
CREATE INDEX IF NOT EXISTS idx_job_sheets_is_confirmed ON job_sheets(is_confirmed);
CREATE INDEX IF NOT EXISTS idx_job_sheets_created_at ON job_sheets(created_at);

DROP TRIGGER IF EXISTS trg_job_sheets_updated_at ON job_sheets;
CREATE TRIGGER trg_job_sheets_updated_at
  BEFORE UPDATE ON job_sheets
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 13. JOB_SHEET_ITEMS (Itemized Material & Labor Scope Breakdown)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS job_sheet_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_sheet_id UUID NOT NULL REFERENCES job_sheets(id) ON DELETE CASCADE,
  is_additional BOOLEAN NOT NULL DEFAULT false,
  item_name TEXT NOT NULL,
  description TEXT,
  quantity NUMERIC(6,2) NOT NULL DEFAULT 1.00 CHECK (quantity > 0.00),
  unit_price NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (unit_price >= 0.00),
  total_price NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (total_price >= 0.00),
  approved_by_employer BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_job_sheet_items_job_sheet_id ON job_sheet_items(job_sheet_id);
CREATE INDEX IF NOT EXISTS idx_job_sheet_items_is_additional ON job_sheet_items(is_additional);
CREATE INDEX IF NOT EXISTS idx_job_sheet_items_created_at ON job_sheet_items(created_at);

-- ----------------------------------------------------------------------------
-- 14. JOB_EVIDENCE (Append-Only Photos, Before/After & Dispute Proof)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS job_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  evidence_type TEXT NOT NULL CHECK (evidence_type IN ('before_work', 'during_work', 'after_work', 'dispute_doc', 'signature', 'invoice')),
  media_url TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_job_evidence_job_id ON job_evidence(job_id);
CREATE INDEX IF NOT EXISTS idx_job_evidence_uploaded_by ON job_evidence(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_job_evidence_type ON job_evidence(evidence_type);
CREATE INDEX IF NOT EXISTS idx_job_evidence_created_at ON job_evidence(created_at);

-- ----------------------------------------------------------------------------
-- 15. PAYMENTS (Customer Inbound Invoices & Platform Commissions)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE RESTRICT,
  employer_id UUID NOT NULL REFERENCES employer_profiles(id) ON DELETE RESTRICT,
  amount NUMERIC(10,2) NOT NULL CHECK (amount > 0.00),
  method payment_method NOT NULL,
  status payment_status NOT NULL DEFAULT 'pending',
  gateway_payment_id TEXT,
  gateway_order_id TEXT,
  platform_fee NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (platform_fee >= 0.00),
  worker_payout NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (worker_payout >= 0.00),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_job_id ON payments(job_id);
CREATE INDEX IF NOT EXISTS idx_payments_employer_id ON payments(employer_id);
CREATE INDEX IF NOT EXISTS idx_payments_method ON payments(method);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);

DROP TRIGGER IF EXISTS trg_payments_updated_at ON payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 16. WALLETS (Worker Balance Ledger: Supports Negative Thresholds for Cash Jobs)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID UNIQUE NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  balance NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  locked_balance NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (locked_balance >= 0.00),
  total_earned NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (total_earned >= 0.00),
  total_withdrawn NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (total_withdrawn >= 0.00),
  is_frozen BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallets_worker_id ON wallets(worker_id);
CREATE INDEX IF NOT EXISTS idx_wallets_is_frozen ON wallets(is_frozen);
CREATE INDEX IF NOT EXISTS idx_wallets_balance ON wallets(balance);
CREATE INDEX IF NOT EXISTS idx_wallets_created_at ON wallets(created_at);

DROP TRIGGER IF EXISTS trg_wallets_updated_at ON wallets;
CREATE TRIGGER trg_wallets_updated_at
  BEFORE UPDATE ON wallets
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 17. WALLET_TRANSACTIONS (Immutable Double-Entry Accounting Trail)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  type wallet_txn_type NOT NULL,
  amount NUMERIC(10,2) NOT NULL,
  balance_before NUMERIC(12,2) NOT NULL,
  balance_after NUMERIC(12,2) NOT NULL,
  reference_type TEXT CHECK (reference_type IN ('job', 'withdrawal', 'dispute', 'admin_adjustment', 'platform_fee')),
  reference_id UUID,
  description TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_transactions_wallet_id ON wallet_transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_type ON wallet_transactions(type);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_created_by ON wallet_transactions(created_by);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_reference_id ON wallet_transactions(reference_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_created_at ON wallet_transactions(created_at);

-- ----------------------------------------------------------------------------
-- 18. WITHDRAWALS (Payout Requests with 2-Business-Day Holding Rule)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS withdrawals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES worker_profiles(id) ON DELETE RESTRICT,
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE RESTRICT,
  amount NUMERIC(10,2) NOT NULL CHECK (amount > 0.00),
  status withdrawal_status NOT NULL DEFAULT 'pending',
  holding_until TIMESTAMPTZ NOT NULL,
  bank_account_name TEXT NOT NULL,
  bank_account_number TEXT NOT NULL,
  bank_ifsc_code TEXT NOT NULL,
  upi_id TEXT,
  payout_reference_id TEXT,
  approved_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  rejected_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  rejected_at TIMESTAMPTZ,
  rejection_reason TEXT,
  admin_note TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_withdrawals_worker_id ON withdrawals(worker_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_wallet_id ON withdrawals(wallet_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_status ON withdrawals(status);
CREATE INDEX IF NOT EXISTS idx_withdrawals_approved_by ON withdrawals(approved_by);
CREATE INDEX IF NOT EXISTS idx_withdrawals_rejected_by ON withdrawals(rejected_by);
CREATE INDEX IF NOT EXISTS idx_withdrawals_holding_until ON withdrawals(holding_until);
CREATE INDEX IF NOT EXISTS idx_withdrawals_created_at ON withdrawals(created_at);

DROP TRIGGER IF EXISTS trg_withdrawals_updated_at ON withdrawals;
CREATE TRIGGER trg_withdrawals_updated_at
  BEFORE UPDATE ON withdrawals
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 19. WALLET_BLOCKS (Auto-Suspension when Balance <= Negative Threshold)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wallet_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  threshold_balance NUMERIC(10,2) NOT NULL DEFAULT -1000.00,
  current_balance NUMERIC(10,2) NOT NULL,
  block_reason TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  blocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unblocked_at TIMESTAMPTZ,
  unblocked_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_blocks_worker_id ON wallet_blocks(worker_id);
CREATE INDEX IF NOT EXISTS idx_wallet_blocks_is_active ON wallet_blocks(is_active);
CREATE INDEX IF NOT EXISTS idx_wallet_blocks_unblocked_by ON wallet_blocks(unblocked_by);
CREATE INDEX IF NOT EXISTS idx_wallet_blocks_created_at ON wallet_blocks(created_at);

-- ----------------------------------------------------------------------------
-- 20. DISPUTES (Arbitration Claims between Employers and Workers)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_number TEXT UNIQUE NOT NULL,
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE RESTRICT,
  opened_by UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  status dispute_status NOT NULL DEFAULT 'opened',
  category TEXT NOT NULL CHECK (category IN ('pricing', 'poor_quality', 'property_damage', 'no_show', 'safety_behavior', 'other')),
  reason TEXT NOT NULL,
  claim_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (claim_amount >= 0.00),
  refund_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (refund_amount >= 0.00),
  resolution TEXT,
  resolved_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_disputes_job_id ON disputes(job_id);
CREATE INDEX IF NOT EXISTS idx_disputes_opened_by ON disputes(opened_by);
CREATE INDEX IF NOT EXISTS idx_disputes_status ON disputes(status);
CREATE INDEX IF NOT EXISTS idx_disputes_resolved_by ON disputes(resolved_by);
CREATE INDEX IF NOT EXISTS idx_disputes_created_at ON disputes(created_at);

DROP TRIGGER IF EXISTS trg_disputes_updated_at ON disputes;
CREATE TRIGGER trg_disputes_updated_at
  BEFORE UPDATE ON disputes
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 21. REVIEWS (Rating & Quality Feedback with Administrative Moderation)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE RESTRICT,
  reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  reviewee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  is_flagged BOOLEAN NOT NULL DEFAULT false,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  moderated_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  moderated_at TIMESTAMPTZ,
  moderation_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_job_id ON reviews(job_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_id ON reviews(reviewer_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewee_id ON reviews(reviewee_id);
CREATE INDEX IF NOT EXISTS idx_reviews_is_flagged ON reviews(is_flagged);
CREATE INDEX IF NOT EXISTS idx_reviews_is_hidden ON reviews(is_hidden);
CREATE INDEX IF NOT EXISTS idx_reviews_moderated_by ON reviews(moderated_by);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at);

DROP TRIGGER IF EXISTS trg_reviews_updated_at ON reviews;
CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 22. BADGES (Reputation Badges, Milestone Tiers & Criteria)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon_url TEXT,
  tier TEXT NOT NULL CHECK (tier IN ('bronze', 'silver', 'gold', 'platinum', 'special')),
  criteria_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_badges_tier ON badges(tier);
CREATE INDEX IF NOT EXISTS idx_badges_is_active ON badges(is_active);
CREATE INDEX IF NOT EXISTS idx_badges_created_at ON badges(created_at);

DROP TRIGGER IF EXISTS trg_badges_updated_at ON badges;
CREATE TRIGGER trg_badges_updated_at
  BEFORE UPDATE ON badges
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ----------------------------------------------------------------------------
-- 23. WORKER_BADGES (Badges Awarded to Workers by Merit or Admin Grant)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS worker_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  awarded_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_worker_badge UNIQUE (worker_id, badge_id)
);

CREATE INDEX IF NOT EXISTS idx_worker_badges_worker_id ON worker_badges(worker_id);
CREATE INDEX IF NOT EXISTS idx_worker_badges_badge_id ON worker_badges(badge_id);
CREATE INDEX IF NOT EXISTS idx_worker_badges_awarded_by ON worker_badges(awarded_by);
CREATE INDEX IF NOT EXISTS idx_worker_badges_created_at ON worker_badges(created_at);

-- ----------------------------------------------------------------------------
-- 24. NOTIFICATIONS (System Push, SMS Alerts & Broadcast Messages)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  target_audience TEXT NOT NULL CHECK (target_audience IN ('all', 'all_workers', 'all_employers', 'single_user')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('system', 'job_alert', 'payout', 'dispute', 'marketing', 'security')),
  data JSONB DEFAULT '{}'::jsonb,
  is_read BOOLEAN NOT NULL DEFAULT false,
  sent_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient_id ON notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_target_audience ON notifications(target_audience);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(notification_type);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_sent_by ON notifications(sent_by);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- ----------------------------------------------------------------------------
-- 25. PLATFORM_CONFIG (Super Admin System Parameters & Business Logic Rules)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  updated_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_platform_config_key ON platform_config(key);
CREATE INDEX IF NOT EXISTS idx_platform_config_updated_by ON platform_config(updated_by);
CREATE INDEX IF NOT EXISTS idx_platform_config_updated_at ON platform_config(updated_at);

DROP TRIGGER IF EXISTS trg_platform_config_updated_at ON platform_config;
CREATE TRIGGER trg_platform_config_updated_at
  BEFORE UPDATE ON platform_config
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- Seed Default Platform Configuration
INSERT INTO platform_config (key, value, description)
VALUES
  ('commission_rate', '{"default_percent": 15.00}'::jsonb, 'Platform fee percentage deducted on service bookings'),
  ('negative_balance_limit', '{"threshold_inr": -1000.00, "auto_block": true}'::jsonb, 'Negative wallet balance limit before auto-blocking worker'),
  ('holding_period', '{"duration_hours": 48, "business_days_only": true}'::jsonb, 'Holding duration on worker earnings prior to withdrawal approval'),
  ('instant_dispatch', '{"radius_km": 15, "timeout_seconds": 90}'::jsonb, 'Worker dispatch radius and broadcast acceptance timer')
ON CONFLICT (key) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 26. AUDIT_LOGS (Immutable Administrative Compliance Trail)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  admin_email TEXT NOT NULL,
  admin_role user_role NOT NULL,
  action TEXT NOT NULL,
  target_table TEXT NOT NULL,
  target_id TEXT NOT NULL,
  justification TEXT NOT NULL,
  before_payload JSONB,
  after_payload JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON audit_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_target_table ON audit_logs(target_table);
CREATE INDEX IF NOT EXISTS idx_audit_logs_target_id ON audit_logs(target_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
