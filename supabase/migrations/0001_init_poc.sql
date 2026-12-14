-- ============================================================================
-- Migration: 0001_init_poc.sql
-- Purpose: Supabase-portable PostgreSQL schema for Legal, Tax & Corporate UI POC
-- Compatible with: Local PostgreSQL 16/18 AND Supabase PostgreSQL
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. User Profiles (matches Supabase auth.users UUID primary key convention)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  persona_code TEXT NOT NULL CHECK (persona_code IN ('LAW_FIRM', 'SOLO_ADVOCATE', 'CA', 'CS', 'CITIZEN')),
  preferred_language TEXT NOT NULL DEFAULT 'en',
  referral_code TEXT NOT NULL UNIQUE,
  referred_by_user_id UUID NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  credit_balance INTEGER NOT NULL DEFAULT 0 CHECK (credit_balance >= 0),
  dpdp_consent_version TEXT NOT NULL DEFAULT '2026.1',
  dpdp_consented_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  zero_training_opt_out BOOLEAN NOT NULL DEFAULT TRUE,
  data_residency_region TEXT NOT NULL DEFAULT 'ap-south-1',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 2. Local Auth Credentials (POC local authentication; replace with Supabase Auth in cloud)
CREATE TABLE IF NOT EXISTS public.local_auth_credentials (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  password_hash TEXT NOT NULL,
  last_login_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Append-Only Credit Wallet Ledger
CREATE TABLE IF NOT EXISTS public.credit_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  delta INTEGER NOT NULL,
  balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
  tx_type TEXT NOT NULL CHECK (tx_type IN (
    'SIGNUP_BONUS',
    'REFERRAL_LOGIN_BONUS',
    'SERVICE_INVITE_BONUS',
    'SERVICE_SPEND',
    'ADMIN_ADJUSTMENT'
  )),
  service_code TEXT NULL,
  reference_id TEXT NULL,
  description TEXT NOT NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_credit_ledger_user_created
  ON public.credit_ledger (user_id, created_at DESC);

-- 4. Referral & Shared-Service Login Events
CREATE TABLE IF NOT EXISTS public.referral_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  invited_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('SIGNUP_VIA_LINK', 'SERVICE_LOGIN_VIA_LINK')),
  service_code TEXT NULL,
  credits_awarded INTEGER NOT NULL CHECK (credits_awarded > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_referral_event UNIQUE (referrer_user_id, invited_user_id, event_type)
);

-- 5. Deterministic Service Catalog (Free Layer 1/Calculators vs Credit-Gated Outputs)
CREATE TABLE IF NOT EXISTS public.service_catalog (
  code TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  persona_code TEXT NOT NULL CHECK (persona_code IN ('LAW_FIRM', 'SOLO_ADVOCATE', 'CA', 'CS', 'CITIZEN', 'ALL')),
  layer_code TEXT NOT NULL CHECK (layer_code IN ('LAYER_1', 'LAYER_2', 'LAYER_3')),
  credit_cost INTEGER NOT NULL DEFAULT 0 CHECK (credit_cost >= 0),
  is_deterministic BOOLEAN NOT NULL DEFAULT TRUE,
  description TEXT NOT NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Deterministic Service Executions
CREATE TABLE IF NOT EXISTS public.service_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_code TEXT NOT NULL REFERENCES public.service_catalog(code),
  credits_spent INTEGER NOT NULL DEFAULT 0 CHECK (credits_spent >= 0),
  input_payload JSONB NOT NULL,
  deterministic_output JSONB NOT NULL,
  grounded_summary TEXT NOT NULL,
  source_refs_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  latency_ms INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_service_executions_user_created
  ON public.service_executions (user_id, created_at DESC);

-- 7. Bitemporal SCD Type 2 Statutory Versions (Valid Time + System Time)
CREATE TABLE IF NOT EXISTS public.statute_versions_bt (
  version_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  section_key TEXT NOT NULL,
  jurisdiction_code TEXT NOT NULL DEFAULT 'IN',
  statute_code TEXT NOT NULL,
  section_number TEXT NOT NULL,
  title TEXT NOT NULL,
  applicability_anchor TEXT NOT NULL,
  effective_period DATERANGE NOT NULL,
  system_period TSTZRANGE NOT NULL,
  retrospective_flag BOOLEAN NOT NULL DEFAULT FALSE,
  judicial_validity_status TEXT NOT NULL DEFAULT 'VALID',
  body_text TEXT NOT NULL,
  plain_language_summary TEXT NOT NULL,
  amendment_note TEXT NOT NULL,
  source_ref_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_statute_versions_bt_lookup
  ON public.statute_versions_bt USING GIST (effective_period, system_period);

-- 8. Bitemporal SCD Type 2 Rate & Threshold Schedules
CREATE TABLE IF NOT EXISTS public.rate_schedules_scd2 (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  schedule_domain TEXT NOT NULL,
  rule_code TEXT NOT NULL,
  effective_period DATERANGE NOT NULL,
  system_period TSTZRANGE NOT NULL,
  parameters_json JSONB NOT NULL,
  source_ref_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. SCD Type 2 Case & Precedent State History
CREATE TABLE IF NOT EXISTS public.case_state_history_scd2 (
  history_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  canonical_case_id TEXT NOT NULL,
  forum_type TEXT NOT NULL,
  case_title TEXT NOT NULL,
  valid_from DATE NOT NULL,
  valid_to DATE NULL,
  is_current BOOLEAN NOT NULL DEFAULT TRUE,
  procedural_stage TEXT NOT NULL,
  precedent_treatment TEXT NOT NULL DEFAULT 'GOOD_LAW',
  summary_note TEXT NOT NULL,
  source_ref_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Continuous Intent-Gap -> Build-Time Intelligence Flywheel Events
CREATE TABLE IF NOT EXISTS public.intent_gap_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_segment TEXT NOT NULL,
  sanitized_query_summary TEXT NOT NULL,
  top_detected_intent TEXT NOT NULL,
  confidence_score NUMERIC(4,3) NOT NULL,
  threshold_applied NUMERIC(4,3) NOT NULL DEFAULT 0.700,
  gap_type TEXT NOT NULL CHECK (gap_type IN (
    'INTENT_BELOW_THRESHOLD',
    'UNSUPPORTED_CAPABILITY',
    'MISSING_DATA_PIPELINE',
    'MISSING_RULE_MODULE'
  )),
  notify_user BOOLEAN NOT NULL DEFAULT FALSE,
  review_status TEXT NOT NULL DEFAULT 'LOGGED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. DPDP Act 2023 Consent Ledger & Immutable Audit Logs (NFRs in UI)
CREATE TABLE IF NOT EXISTS public.dpdp_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  consent_version TEXT NOT NULL,
  purpose TEXT NOT NULL,
  granted BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_created
  ON public.audit_logs (user_id, created_at DESC);
