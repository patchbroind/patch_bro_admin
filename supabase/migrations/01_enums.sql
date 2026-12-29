-- ============================================================================
-- PATCH BRO ADMIN WEB PANEL - DATABASE MIGRATION
-- File 01: ENUMS & SYSTEM EXTENSIONS
-- Description: Core enumerated types for user roles, 13 job states, financial
--              lifecycle, disputes, verification, and admin RBAC permissions.
-- ============================================================================

-- 1. Enable required PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. User Roles across marketplace & operations
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM (
    'super_admin',
    'admin',
    'worker',
    'employer'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 3. Complete 13 Job Lifecycle States
DO $$ BEGIN
  CREATE TYPE job_status AS ENUM (
    'draft',
    'published',
    'inviting',
    'assigned',
    'on_the_way',
    'arrived',
    'job_sheet_pending',
    'job_sheet_confirmed',
    'in_progress',
    'additional_work',
    'completed',
    'cancelled',
    'expired'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 4. Worker Dispatch Invitation Status
DO $$ BEGIN
  CREATE TYPE invitation_status AS ENUM (
    'pending',
    'accepted',
    'declined',
    'expired',
    'cancelled'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 5. Payment Methods
DO $$ BEGIN
  CREATE TYPE payment_method AS ENUM (
    'cash',
    'online',
    'upi',
    'wallet',
    'card',
    'netbanking'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 6. Payment Statuses
DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM (
    'pending',
    'processing',
    'completed',
    'failed',
    'refunded',
    'partially_refunded'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 7. Withdrawal / Payout Statuses (with 2-day holding requirement)
DO $$ BEGIN
  CREATE TYPE withdrawal_status AS ENUM (
    'pending',
    'holding',
    'approved',
    'processing',
    'completed',
    'rejected',
    'failed'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 8. Dispute Mediation Statuses
DO $$ BEGIN
  CREATE TYPE dispute_status AS ENUM (
    'opened',
    'under_review',
    'investigating',
    'resolved',
    'dismissed'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 9. Double-Entry Ledger Transaction Types
DO $$ BEGIN
  CREATE TYPE wallet_txn_type AS ENUM (
    'job_payout',          -- Earnings credited to worker from online booking
    'platform_fee',        -- 15% commission debited from worker wallet (cash jobs)
    'withdrawal',          -- Payout deduction from wallet
    'withdrawal_refund',   -- Reversal of failed/rejected withdrawal back to balance
    'admin_credit',        -- Manual positive ledger adjustment by authorized admin
    'admin_debit',         -- Manual negative ledger adjustment by authorized admin
    'dispute_adjustment',  -- Arbitration adjustment
    'referral_bonus'       -- Worker incentive grant
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 10. Worker KYC Document Verification Status
DO $$ BEGIN
  CREATE TYPE verification_status AS ENUM (
    'pending',
    'submitted',
    'verified',
    'rejected',
    'action_required'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 11. Granular Administrative RBAC Permissions
DO $$ BEGIN
  CREATE TYPE admin_permission AS ENUM (
    'manage_admins',           -- Super admin only: create/modify admins
    'manage_platform_config',  -- Super admin only: fees, thresholds, SLAs
    'manage_workers',          -- Edit profiles, toggle block status
    'manage_employers',        -- Edit profiles, view activity, moderate
    'manage_jobs',             -- Lifecycle controls, force cancel, dispatch
    'manage_jobsheets',        -- Job sheet inspection & emergency overrides
    'manage_disputes',         -- Arbitration and dispute refund settlements
    'manage_withdrawals',      -- Approve/reject payout requests
    'manage_wallets',          -- Ledger audits, balance adjustments
    'manage_verifications',    -- Review Aadhaar, driving license, KYC
    'manage_badges',           -- Grant/revoke worker reputation badges
    'manage_reviews',          -- Flag, hide, or moderate customer reviews
    'manage_notifications',    -- Send system broadcasts and emergency push alerts
    'view_reports',            -- Access business intelligence and financial exports
    'view_audit_logs'          -- Access immutable administrative audit trail
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
