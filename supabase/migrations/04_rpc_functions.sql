-- ============================================================================
-- PATCH BRO ADMIN WEB PANEL - DATABASE MIGRATION
-- File 04: ADMINISTRATIVE RPC FUNCTIONS (SECURITY DEFINER)
-- Description: Core transactional functions for admin operations:
--              1. admin_approve_withdrawal
--              2. admin_reject_withdrawal
--              3. admin_adjust_wallet
--              4. admin_block_worker / admin_unblock_worker
--              5. admin_resolve_dispute
--              6. admin_verify_worker
--              7. admin_force_cancel_job
--              Every function checks caller role/permissions and writes an audit log.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 0. INTERNAL AUDIT LOGGING HELPER
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION log_admin_action(
  p_action TEXT,
  p_target_table TEXT,
  p_target_id TEXT,
  p_justification TEXT,
  p_before JSONB DEFAULT NULL,
  p_after JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_admin_user RECORD;
  v_log_id UUID;
BEGIN
  SELECT id, email, role INTO v_admin_user
  FROM admin_users
  WHERE id = auth.uid() AND status = 'active';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Unauthorized: Caller is not an active administrative user.';
  END IF;

  INSERT INTO audit_logs (
    admin_id,
    admin_email,
    admin_role,
    action,
    target_table,
    target_id,
    justification,
    before_payload,
    after_payload,
    ip_address
  ) VALUES (
    v_admin_user.id,
    v_admin_user.email,
    v_admin_user.role,
    p_action,
    p_target_table,
    p_target_id,
    p_justification,
    p_before,
    p_after,
    inet_client_addr()::TEXT
  ) RETURNING id INTO v_log_id;

  RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- 1. admin_approve_withdrawal
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION admin_approve_withdrawal(
  withdrawal_id UUID,
  note TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_w RECORD;
  v_wallet RECORD;
  v_before JSONB;
  v_after JSONB;
BEGIN
  -- Permission Check
  IF NOT (auth_is_admin() AND auth_has_permission('manage_withdrawals')) THEN
    RAISE EXCEPTION 'Access Denied: manage_withdrawals permission required.';
  END IF;

  -- Lock withdrawal row
  SELECT * INTO v_w
  FROM withdrawals
  WHERE id = withdrawal_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Withdrawal request % not found.', withdrawal_id;
  END IF;

  IF v_w.status NOT IN ('pending', 'holding') THEN
    RAISE EXCEPTION 'Invalid withdrawal state: Cannot approve withdrawal in % status.', v_w.status;
  END IF;

  -- Enforce 2-business-day holding period rule unless super_admin overrides
  IF v_w.holding_until > NOW() AND NOT auth_is_super_admin() THEN
    RAISE EXCEPTION 'Compliance Restriction: Mandatory 48-hour holding period has not elapsed (holding until %). Only super_admin may override.', v_w.holding_until;
  END IF;

  -- Lock wallet
  SELECT * INTO v_wallet
  FROM wallets
  WHERE id = v_w.wallet_id
  FOR UPDATE;

  v_before := to_jsonb(v_w);

  -- Deduct from locked_balance and increment total_withdrawn
  UPDATE wallets
  SET locked_balance = GREATEST(0.00, locked_balance - v_w.amount),
      total_withdrawn = total_withdrawn + v_w.amount
  WHERE id = v_wallet.id;

  -- Transition status
  UPDATE withdrawals
  SET status = 'approved',
      admin_note = COALESCE(note, 'Withdrawal approved for processing via Razorpay Payouts'),
      approved_by = auth.uid(),
      approved_at = NOW()
  WHERE id = withdrawal_id
  RETURNING * INTO v_w;

  v_after := to_jsonb(v_w);

  -- Insert ledger transaction
  INSERT INTO wallet_transactions (
    wallet_id,
    type,
    amount,
    balance_before,
    balance_after,
    reference_type,
    reference_id,
    description,
    created_by
  ) VALUES (
    v_wallet.id,
    'withdrawal',
    -v_w.amount,
    v_wallet.balance,
    v_wallet.balance,
    'withdrawal',
    v_w.id,
    'Disbursed withdrawal payout to ' || v_w.bank_account_name,
    auth.uid()
  );

  -- Log administrative action
  PERFORM log_admin_action(
    'APPROVE_WITHDRAWAL',
    'withdrawals',
    withdrawal_id::TEXT,
    COALESCE(note, 'Approved worker payout request'),
    v_before,
    v_after
  );

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Withdrawal approved successfully',
    'withdrawal', v_after
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- 2. admin_reject_withdrawal
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION admin_reject_withdrawal(
  withdrawal_id UUID,
  reason TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_w RECORD;
  v_wallet RECORD;
  v_before JSONB;
  v_after JSONB;
  v_new_balance NUMERIC;
BEGIN
  -- Permission Check
  IF NOT (auth_is_admin() AND auth_has_permission('manage_withdrawals')) THEN
    RAISE EXCEPTION 'Access Denied: manage_withdrawals permission required.';
  END IF;

  IF reason IS NULL OR TRIM(reason) = '' THEN
    RAISE EXCEPTION 'Validation Error: A specific rejection reason is required.';
  END IF;

  -- Lock withdrawal row
  SELECT * INTO v_w
  FROM withdrawals
  WHERE id = withdrawal_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Withdrawal request % not found.', withdrawal_id;
  END IF;

  IF v_w.status NOT IN ('pending', 'holding') THEN
    RAISE EXCEPTION 'Cannot reject withdrawal in % status.', v_w.status;
  END IF;

  -- Lock wallet
  SELECT * INTO v_wallet
  FROM wallets
  WHERE id = v_w.wallet_id
  FOR UPDATE;

  v_before := to_jsonb(v_w);
  v_new_balance := v_wallet.balance + v_w.amount;

  -- Return locked funds back to available balance
  UPDATE wallets
  SET balance = v_new_balance,
      locked_balance = GREATEST(0.00, locked_balance - v_w.amount)
  WHERE id = v_wallet.id;

  -- Transition status
  UPDATE withdrawals
  SET status = 'rejected',
      rejection_reason = reason,
      rejected_by = auth.uid(),
      rejected_at = NOW()
  WHERE id = withdrawal_id
  RETURNING * INTO v_w;

  v_after := to_jsonb(v_w);

  -- Write reversal ledger transaction
  INSERT INTO wallet_transactions (
    wallet_id,
    type,
    amount,
    balance_before,
    balance_after,
    reference_type,
    reference_id,
    description,
    created_by
  ) VALUES (
    v_wallet.id,
    'withdrawal_refund',
    v_w.amount,
    v_wallet.balance,
    v_new_balance,
    'withdrawal',
    v_w.id,
    'Reversal of rejected withdrawal: ' || reason,
    auth.uid()
  );

  -- Audit log
  PERFORM log_admin_action(
    'REJECT_WITHDRAWAL',
    'withdrawals',
    withdrawal_id::TEXT,
    reason,
    v_before,
    v_after
  );

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Withdrawal rejected and funds refunded to worker wallet',
    'withdrawal', v_after
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- 3. admin_adjust_wallet (Writes double-entry ledger row)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION admin_adjust_wallet(
  worker_id UUID,
  amount NUMERIC,
  reason TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_wallet RECORD;
  v_worker RECORD;
  v_balance_before NUMERIC;
  v_balance_after NUMERIC;
  v_txn_type wallet_txn_type;
  v_before JSONB;
  v_after JSONB;
  v_threshold NUMERIC := -1000.00;
BEGIN
  -- Permission Check
  IF NOT (auth_is_admin() AND auth_has_permission('manage_wallets')) THEN
    RAISE EXCEPTION 'Access Denied: manage_wallets permission required.';
  END IF;

  IF amount = 0 THEN
    RAISE EXCEPTION 'Validation Error: Adjustment amount cannot be zero.';
  END IF;

  IF reason IS NULL OR TRIM(reason) = '' THEN
    RAISE EXCEPTION 'Validation Error: Mandatory justification required for balance adjustments.';
  END IF;

  -- Lock wallet row
  SELECT * INTO v_wallet
  FROM wallets
  WHERE wallets.worker_id = admin_adjust_wallet.worker_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Wallet record for worker % not found.', worker_id;
  END IF;

  v_before := to_jsonb(v_wallet);
  v_balance_before := v_wallet.balance;
  v_balance_after := v_balance_before + amount;

  -- Determine transaction type
  IF amount > 0 THEN
    v_txn_type := 'admin_credit';
  ELSE
    v_txn_type := 'admin_debit';
  END IF;

  -- Update wallet
  UPDATE wallets
  SET balance = v_balance_after
  WHERE id = v_wallet.id
  RETURNING * INTO v_wallet;

  v_after := to_jsonb(v_wallet);

  -- Insert ledger transaction
  INSERT INTO wallet_transactions (
    wallet_id,
    type,
    amount,
    balance_before,
    balance_after,
    reference_type,
    description,
    created_by
  ) VALUES (
    v_wallet.id,
    v_txn_type,
    amount,
    v_balance_before,
    v_balance_after,
    'admin_adjustment',
    reason,
    auth.uid()
  );

  -- Auto-block check if balance <= -1000 threshold
  IF v_balance_after <= v_threshold THEN
    UPDATE worker_profiles
    SET is_blocked = true,
        block_reason = 'Automated suspension: Negative wallet balance threshold exceeded (₹' || v_balance_after || ')',
        blocked_at = NOW()
    WHERE id = worker_id;

    INSERT INTO wallet_blocks (
      worker_id,
      threshold_balance,
      current_balance,
      block_reason,
      is_active
    ) VALUES (
      worker_id,
      v_threshold,
      v_balance_after,
      'Automated suspension: Negative wallet balance threshold exceeded',
      true
    );
  -- Auto-unblock check if account was suspended for negative balance and is now above threshold
  ELSIF v_balance_after > v_threshold THEN
    SELECT * INTO v_worker FROM worker_profiles WHERE id = worker_id;
    IF v_worker.is_blocked AND v_worker.block_reason LIKE '%Negative wallet balance%' THEN
      UPDATE worker_profiles
      SET is_blocked = false,
          block_reason = NULL,
          blocked_at = NULL
      WHERE id = worker_id;

      UPDATE wallet_blocks
      SET is_active = false,
          unblocked_at = NOW(),
          unblocked_by = auth.uid()
      WHERE wallet_blocks.worker_id = admin_adjust_wallet.worker_id AND is_active = true;
    END IF;
  END IF;

  -- Write audit log
  PERFORM log_admin_action(
    'ADJUST_WALLET',
    'wallets',
    v_wallet.id::TEXT,
    reason,
    v_before,
    v_after
  );

  RETURN jsonb_build_object(
    'success', true,
    'balance_before', v_balance_before,
    'balance_after', v_balance_after,
    'adjustment', amount
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- 4. admin_block_worker & admin_unblock_worker
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION admin_block_worker(
  worker_id UUID,
  reason TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_worker RECORD;
  v_before JSONB;
  v_after JSONB;
BEGIN
  IF NOT (auth_is_admin() AND auth_has_permission('manage_workers')) THEN
    RAISE EXCEPTION 'Access Denied: manage_workers permission required.';
  END IF;

  IF reason IS NULL OR TRIM(reason) = '' THEN
    RAISE EXCEPTION 'Validation Error: Justification required to block worker account.';
  END IF;

  SELECT * INTO v_worker
  FROM worker_profiles
  WHERE id = worker_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Worker % not found.', worker_id;
  END IF;

  v_before := to_jsonb(v_worker);

  UPDATE worker_profiles
  SET is_blocked = true,
      block_reason = reason,
      blocked_at = NOW()
  WHERE id = worker_id
  RETURNING * INTO v_worker;

  v_after := to_jsonb(v_worker);

  -- Record in wallet blocks
  INSERT INTO wallet_blocks (
    worker_id,
    threshold_balance,
    current_balance,
    block_reason,
    is_active
  )
  SELECT
    worker_id,
    -1000.00,
    w.balance,
    reason,
    true
  FROM wallets w
  WHERE w.worker_id = admin_block_worker.worker_id;

  PERFORM log_admin_action(
    'BLOCK_WORKER',
    'worker_profiles',
    worker_id::TEXT,
    reason,
    v_before,
    v_after
  );

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Worker account suspended successfully',
    'worker', v_after
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION admin_unblock_worker(
  worker_id UUID,
  reason TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_worker RECORD;
  v_before JSONB;
  v_after JSONB;
BEGIN
  IF NOT (auth_is_admin() AND auth_has_permission('manage_workers')) THEN
    RAISE EXCEPTION 'Access Denied: manage_workers permission required.';
  END IF;

  IF reason IS NULL OR TRIM(reason) = '' THEN
    RAISE EXCEPTION 'Validation Error: Justification required to restore worker account.';
  END IF;

  SELECT * INTO v_worker
  FROM worker_profiles
  WHERE id = worker_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Worker % not found.', worker_id;
  END IF;

  v_before := to_jsonb(v_worker);

  UPDATE worker_profiles
  SET is_blocked = false,
      block_reason = NULL,
      blocked_at = NULL
  WHERE id = worker_id
  RETURNING * INTO v_worker;

  v_after := to_jsonb(v_worker);

  -- Close active wallet blocks
  UPDATE wallet_blocks
  SET is_active = false,
      unblocked_at = NOW(),
      unblocked_by = auth.uid()
  WHERE wallet_blocks.worker_id = admin_unblock_worker.worker_id AND is_active = true;

  PERFORM log_admin_action(
    'UNBLOCK_WORKER',
    'worker_profiles',
    worker_id::TEXT,
    reason,
    v_before,
    v_after
  );

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Worker account restored to active status',
    'worker', v_after
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- 5. admin_resolve_dispute
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION admin_resolve_dispute(
  dispute_id UUID,
  resolution TEXT,
  refund_amount NUMERIC DEFAULT 0.00
)
RETURNS JSONB AS $$
DECLARE
  v_dispute RECORD;
  v_before JSONB;
  v_after JSONB;
BEGIN
  IF NOT (auth_is_admin() AND auth_has_permission('manage_disputes')) THEN
    RAISE EXCEPTION 'Access Denied: manage_disputes permission required.';
  END IF;

  IF resolution IS NULL OR TRIM(resolution) = '' THEN
    RAISE EXCEPTION 'Validation Error: Formal dispute resolution findings are required.';
  END IF;

  IF refund_amount < 0 THEN
    RAISE EXCEPTION 'Validation Error: Refund amount cannot be negative.';
  END IF;

  SELECT * INTO v_dispute
  FROM disputes
  WHERE id = dispute_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Dispute % not found.', dispute_id;
  END IF;

  IF v_dispute.status = 'resolved' THEN
    RAISE EXCEPTION 'Dispute % is already resolved.', dispute_id;
  END IF;

  v_before := to_jsonb(v_dispute);

  UPDATE disputes
  SET status = 'resolved',
      resolution = admin_resolve_dispute.resolution,
      refund_amount = admin_resolve_dispute.refund_amount,
      resolved_by = auth.uid(),
      resolved_at = NOW()
  WHERE id = dispute_id
  RETURNING * INTO v_dispute;

  v_after := to_jsonb(v_dispute);

  PERFORM log_admin_action(
    'RESOLVE_DISPUTE',
    'disputes',
    dispute_id::TEXT,
    resolution,
    v_before,
    v_after
  );

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Dispute resolved successfully',
    'dispute', v_after
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- 6. admin_verify_worker
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION admin_verify_worker(
  worker_id UUID,
  status verification_status,
  note TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_worker RECORD;
  v_before JSONB;
  v_after JSONB;
BEGIN
  IF NOT (auth_is_admin() AND auth_has_permission('manage_verifications')) THEN
    RAISE EXCEPTION 'Access Denied: manage_verifications permission required.';
  END IF;

  SELECT * INTO v_worker
  FROM worker_profiles
  WHERE id = worker_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Worker % not found.', worker_id;
  END IF;

  v_before := to_jsonb(v_worker);

  UPDATE worker_profiles
  SET verification_status = status,
      verified_at = CASE WHEN status = 'verified' THEN NOW() ELSE NULL END,
      verified_by = CASE WHEN status = 'verified' THEN auth.uid() ELSE NULL END
  WHERE id = worker_id
  RETURNING * INTO v_worker;

  v_after := to_jsonb(v_worker);

  PERFORM log_admin_action(
    'VERIFY_WORKER',
    'worker_profiles',
    worker_id::TEXT,
    COALESCE(note, 'Worker verification state updated to ' || status::TEXT),
    v_before,
    v_after
  );

  RETURN jsonb_build_object(
    'success', true,
    'verification_status', status,
    'worker', v_after
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- 7. admin_force_cancel_job
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION admin_force_cancel_job(
  job_id UUID,
  reason TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_job RECORD;
  v_before JSONB;
  v_after JSONB;
BEGIN
  IF NOT (auth_is_admin() AND auth_has_permission('manage_jobs')) THEN
    RAISE EXCEPTION 'Access Denied: manage_jobs permission required.';
  END IF;

  IF reason IS NULL OR TRIM(reason) = '' THEN
    RAISE EXCEPTION 'Validation Error: Cancellation justification required.';
  END IF;

  SELECT * INTO v_job
  FROM jobs
  WHERE id = job_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Job % not found.', job_id;
  END IF;

  IF v_job.status IN ('completed', 'cancelled') THEN
    RAISE EXCEPTION 'Cannot cancel job in % status.', v_job.status;
  END IF;

  v_before := to_jsonb(v_job);

  UPDATE jobs
  SET status = 'cancelled',
      cancellation_reason = reason,
      cancelled_by = auth.uid(),
      cancelled_at = NOW()
  WHERE id = job_id
  RETURNING * INTO v_job;

  v_after := to_jsonb(v_job);

  -- Cancel all active dispatch invitations
  UPDATE job_invitations
  SET status = 'cancelled'
  WHERE job_invitations.job_id = admin_force_cancel_job.job_id
    AND status = 'pending';

  PERFORM log_admin_action(
    'FORCE_CANCEL_JOB',
    'jobs',
    job_id::TEXT,
    reason,
    v_before,
    v_after
  );

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Job cancelled by administrative authority',
    'job', v_after
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
