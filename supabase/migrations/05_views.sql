-- ============================================================================
-- PATCH BRO ADMIN WEB PANEL - DATABASE MIGRATION
-- File 05: ANALYTICAL AGGREGATION VIEWS FOR DASHBOARD & BI
-- Description: Provides optimized real-time analytical views:
--              1. v_admin_kpis
--              2. v_jobs_by_status
--              3. v_revenue_daily
--              4. v_worker_leaderboard
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. v_admin_kpis (Single-row snapshot of high-priority operational metrics)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_admin_kpis AS
SELECT
  -- Job Operations
  (SELECT COUNT(*) FROM jobs WHERE status IN ('inviting', 'assigned', 'on_the_way', 'arrived', 'job_sheet_pending', 'job_sheet_confirmed', 'in_progress', 'additional_work'))::INT AS active_jobs_count,
  (SELECT COUNT(*) FROM jobs WHERE status = 'completed')::INT AS completed_jobs_count,
  (SELECT COUNT(*) FROM jobs WHERE status = 'cancelled')::INT AS cancelled_jobs_count,
  (SELECT COUNT(*) FROM jobs WHERE status = 'draft')::INT AS draft_jobs_count,

  -- Technician Network
  (SELECT COUNT(*) FROM worker_profiles)::INT AS total_workers_count,
  (SELECT COUNT(*) FROM worker_profiles WHERE verification_status = 'verified' AND is_blocked = false)::INT AS active_verified_workers_count,
  (SELECT COUNT(*) FROM worker_profiles WHERE verification_status IN ('pending', 'submitted'))::INT AS pending_verifications_count,
  (SELECT COUNT(*) FROM worker_profiles WHERE is_blocked = true)::INT AS suspended_workers_count,

  -- Customer Base
  (SELECT COUNT(*) FROM employer_profiles)::INT AS total_employers_count,

  -- Dispute & Quality Escalations
  (SELECT COUNT(*) FROM disputes WHERE status IN ('opened', 'under_review', 'investigating'))::INT AS open_disputes_count,
  (SELECT COUNT(*) FROM reviews WHERE is_flagged = true AND is_hidden = false)::INT AS flagged_reviews_count,

  -- Financial Liquidity & Payouts Queue
  (SELECT COUNT(*) FROM withdrawals WHERE status IN ('pending', 'holding'))::INT AS pending_withdrawals_count,
  (SELECT COALESCE(SUM(amount), 0.00) FROM withdrawals WHERE status IN ('pending', 'holding'))::NUMERIC(12,2) AS pending_withdrawal_amount,
  (SELECT COUNT(*) FROM wallets WHERE balance < 0.00)::INT AS negative_balance_wallets_count,
  (SELECT COALESCE(SUM(balance), 0.00) FROM wallets WHERE balance < 0.00)::NUMERIC(12,2) AS total_negative_balance_exposure,

  -- Platform Marketplace Volume (INR)
  (SELECT COALESCE(SUM(amount), 0.00) FROM payments WHERE status = 'completed')::NUMERIC(14,2) AS gross_marketplace_volume,
  (SELECT COALESCE(SUM(platform_fee), 0.00) FROM payments WHERE status = 'completed')::NUMERIC(14,2) AS total_platform_commission_earned,
  (SELECT COALESCE(SUM(worker_payout), 0.00) FROM payments WHERE status = 'completed')::NUMERIC(14,2) AS total_worker_earnings_disbursed;

-- ----------------------------------------------------------------------------
-- 2. v_jobs_by_status (Distribution across all 13 job lifecycle states)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_jobs_by_status AS
WITH totals AS (
  SELECT COUNT(*) AS grand_total FROM jobs
)
SELECT
  j.status,
  COUNT(j.id)::INT AS job_count,
  COALESCE(SUM(j.estimated_total), 0.00)::NUMERIC(12,2) AS total_estimated_value,
  COALESCE(SUM(COALESCE(j.final_total, j.estimated_total)), 0.00)::NUMERIC(12,2) AS total_final_value,
  COALESCE(SUM(j.platform_fee_amount), 0.00)::NUMERIC(12,2) AS total_platform_fees,
  ROUND((COUNT(j.id)::NUMERIC / NULLIF(MAX(t.grand_total), 0)::NUMERIC) * 100, 2) AS percentage_of_total,
  ROUND(AVG(j.estimated_hours), 1) AS avg_estimated_hours
FROM (
  SELECT unnest(enum_range(NULL::job_status)) AS status
) s
LEFT JOIN jobs j ON j.status = s.status
CROSS JOIN totals t
GROUP BY j.status, s.status
ORDER BY job_count DESC;

-- ----------------------------------------------------------------------------
-- 3. v_revenue_daily (90-Day rolling day-by-day financial revenue audit)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_revenue_daily AS
SELECT
  date_trunc('day', p.paid_at)::DATE AS transaction_date,
  COUNT(p.id)::INT AS payments_count,
  COALESCE(SUM(p.amount), 0.00)::NUMERIC(12,2) AS gross_booking_volume,
  COALESCE(SUM(p.platform_fee), 0.00)::NUMERIC(12,2) AS net_platform_fee_revenue,
  COALESCE(SUM(p.worker_payout), 0.00)::NUMERIC(12,2) AS total_worker_payout,
  COUNT(CASE WHEN p.method = 'cash' THEN 1 END)::INT AS cash_orders_count,
  COALESCE(SUM(CASE WHEN p.method = 'cash' THEN p.platform_fee ELSE 0.00 END), 0.00)::NUMERIC(12,2) AS cash_platform_fee_debits,
  COUNT(CASE WHEN p.method != 'cash' THEN 1 END)::INT AS online_orders_count,
  COALESCE(SUM(CASE WHEN p.method != 'cash' THEN p.platform_fee ELSE 0.00 END), 0.00)::NUMERIC(12,2) AS online_platform_fee_collected
FROM payments p
WHERE p.status = 'completed'
  AND p.paid_at >= (NOW() - INTERVAL '90 days')
GROUP BY date_trunc('day', p.paid_at)::DATE
ORDER BY transaction_date DESC;

-- ----------------------------------------------------------------------------
-- 4. v_worker_leaderboard (Top performing technicians & reliability rankings)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_worker_leaderboard AS
SELECT
  w.id AS worker_id,
  p.full_name,
  p.phone,
  p.avatar_url,
  w.city,
  w.verification_status,
  w.rating_avg,
  w.jobs_completed_count,
  w.is_available,
  w.is_blocked,
  w.experience_years,
  COALESCE(wal.balance, 0.00)::NUMERIC(12,2) AS current_wallet_balance,
  COALESCE(wal.total_earned, 0.00)::NUMERIC(12,2) AS lifetime_earned,
  COALESCE(badge_agg.badge_count, 0)::INT AS badges_awarded_count,
  COALESCE(skill_agg.skills_list, 'General') AS skills_list
FROM worker_profiles w
JOIN profiles p ON p.id = w.id
LEFT JOIN wallets wal ON wal.worker_id = w.id
LEFT JOIN (
  SELECT
    worker_id,
    COUNT(badge_id) AS badge_count
  FROM worker_badges
  GROUP BY worker_id
) badge_agg ON badge_agg.worker_id = w.id
LEFT JOIN (
  SELECT
    ws.worker_id,
    string_agg(s.name, ', ' ORDER BY ws.is_primary DESC) AS skills_list
  FROM worker_skills ws
  JOIN skills s ON s.id = ws.skill_id
  GROUP BY ws.worker_id
) skill_agg ON skill_agg.worker_id = w.id
ORDER BY
  w.is_blocked ASC,
  w.rating_avg DESC,
  w.jobs_completed_count DESC;

-- Grant analytical access to authenticated admin users
GRANT SELECT ON v_admin_kpis TO authenticated;
GRANT SELECT ON v_jobs_by_status TO authenticated;
GRANT SELECT ON v_revenue_daily TO authenticated;
GRANT SELECT ON v_worker_leaderboard TO authenticated;
