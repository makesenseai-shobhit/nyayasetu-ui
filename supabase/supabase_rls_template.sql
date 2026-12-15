-- ============================================================================
-- Reference Migration: supabase_rls_template.sql
-- Purpose: Run this ONLY when migrating the POC from Local PostgreSQL to Supabase
--          with Supabase Auth enabled. Not executed against local Postgres POC.
-- ============================================================================

-- 1. Enable Row-Level Security (RLS) on user-scoped tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.intent_gap_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dpdp_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 2. User-scoped read/write policies using Supabase auth.uid()
CREATE POLICY "Users read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users read own credit ledger"
  ON public.credit_ledger FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users read own referral events"
  ON public.referral_events FOR SELECT
  USING (auth.uid() = referrer_user_id OR auth.uid() = invited_user_id);

CREATE POLICY "Users read own service executions"
  ON public.service_executions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users read own dpdp consents"
  ON public.dpdp_consents FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users read own audit logs"
  ON public.audit_logs FOR SELECT
  USING (auth.uid() = user_id);

-- 3. Public read access for Layer 1 deterministic catalogs & bitemporal statutes
ALTER TABLE public.service_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.statute_versions_bt ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_schedules_scd2 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_state_history_scd2 ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read service catalog"
  ON public.service_catalog FOR SELECT
  USING (true);

CREATE POLICY "Public read bitemporal statutes"
  ON public.statute_versions_bt FOR SELECT
  USING (true);

CREATE POLICY "Public read scd2 rate schedules"
  ON public.rate_schedules_scd2 FOR SELECT
  USING (true);

CREATE POLICY "Public read scd2 case history"
  ON public.case_state_history_scd2 FOR SELECT
  USING (true);
