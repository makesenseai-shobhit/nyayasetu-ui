-- ============================================================================
-- Migration: 0003_seed_rate_schedules.sql
-- Purpose: Index and idempotently seed bitemporal rate & threshold schedules
--          for deterministic rules execution and JurisdictionPack ('IN') parity.
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_rate_schedules_scd2_lookup
  ON public.rate_schedules_scd2 USING GIST (effective_period, system_period);

DELETE FROM public.rate_schedules_scd2 WHERE source_ref_id LIKE 'POC_SEED_%';

INSERT INTO public.rate_schedules_scd2 (
  schedule_domain, rule_code, effective_period, system_period, parameters_json, source_ref_id
) VALUES
  (
    'CPA_FEE',
    'CPA_2019_FORUM_AND_FEES',
    '[2020-07-20, infinity)'::daterange,
    '[2024-01-01 00:00:00+00, infinity)'::tstzrange,
    '{
      "limitationYears": 2,
      "dcdrcMaxInr": 5000000,
      "scdrMaxInr": 20000000,
      "feeSlabs": [
        { "maxInr": 500000, "feeInr": 0 },
        { "maxInr": 1000000, "feeInr": 200 },
        { "maxInr": 2000000, "feeInr": 400 },
        { "maxInr": 5000000, "feeInr": 1000 },
        { "maxInr": 10000000, "feeInr": 2000 },
        { "maxInr": 20000000, "feeInr": 2500 },
        { "maxInr": null, "feeInr": 3000 }
      ]
    }'::jsonb,
    'POC_SEED_RATE_CPA_2019'
  ),
  (
    'CRIMINAL_TRANSITION',
    'BNSS_531_CUTOFF',
    '[1974-04-01, 2024-07-01)'::daterange,
    '[2024-01-01 00:00:00+00, infinity)'::tstzrange,
    '{
      "cutoffDate": "2024-07-01",
      "substantiveCode": "IPC 1860",
      "proceduralCode": "CrPC 1973",
      "evidenceCode": "Indian Evidence Act, 1872"
    }'::jsonb,
    'POC_SEED_RATE_CRIM_LEGACY'
  ),
  (
    'CRIMINAL_TRANSITION',
    'BNSS_531_CUTOFF',
    '[2024-07-01, infinity)'::daterange,
    '[2024-07-01 00:00:00+00, infinity)'::tstzrange,
    '{
      "cutoffDate": "2024-07-01",
      "substantiveCode": "BNS 2023",
      "proceduralCode": "BNSS 2023",
      "evidenceCode": "Bharatiya Sakshya Adhiniyam, 2023"
    }'::jsonb,
    'POC_SEED_RATE_CRIM_BNS'
  ),
  (
    'CRIMINAL_TRANSITION',
    'NI_138_TIMELINES',
    '[1989-04-01, infinity)'::daterange,
    '[2024-01-01 00:00:00+00, infinity)'::tstzrange,
    '{
      "demandNoticeDays": 30,
      "drawerCureDays": 15,
      "complaintFilingDays": 30
    }'::jsonb,
    'POC_SEED_RATE_NI138'
  ),
  (
    'COMMERCIAL_COURTS',
    'CCA_12A_AND_120D',
    '[2018-05-03, infinity)'::daterange,
    '[2024-01-01 00:00:00+00, infinity)'::tstzrange,
    '{
      "baselineDays": 30,
      "absoluteForfeitureDays": 120,
      "efilingMaxMbAppellate": 25,
      "efilingMaxMbHighCourt": 50
    }'::jsonb,
    'POC_SEED_RATE_CCA_120D'
  ),
  (
    'TAX_REGIME',
    'IT_REGIME_TRANSITION',
    '[1962-04-01, 2026-04-01)'::daterange,
    '[2024-01-01 00:00:00+00, infinity)'::tstzrange,
    '{
      "actName": "Income-tax Act, 1961 (Previous / Assessment Year framework)",
      "transitionStartYear": 2026,
      "firstAppealPreDepositPct": 20
    }'::jsonb,
    'POC_SEED_RATE_IT_1961'
  ),
  (
    'TAX_REGIME',
    'IT_REGIME_TRANSITION',
    '[2026-04-01, infinity)'::daterange,
    '[2026-04-01 00:00:00+00, infinity)'::tstzrange,
    '{
      "actName": "Income-tax Act, 2025 (Tax Year framework)",
      "transitionStartYear": 2026,
      "firstAppealPreDepositPct": 20
    }'::jsonb,
    'POC_SEED_RATE_IT_2025'
  ),
  (
    'TAX_REGIME',
    'GST_DEMAND_FRAMEWORK',
    '[2017-07-01, 2024-04-01)'::daterange,
    '[2024-01-01 00:00:00+00, infinity)'::tstzrange,
    '{
      "frameworkLabel": "CGST Act Section 73 / 74 (Legacy non-fraud vs fraud framework)",
      "sec74aStartYear": 2024,
      "firstAppealPreDepositPct": 10,
      "gstatPreDepositPct": 20
    }'::jsonb,
    'POC_SEED_RATE_GST_73_74'
  ),
  (
    'TAX_REGIME',
    'GST_DEMAND_FRAMEWORK',
    '[2024-04-01, infinity)'::daterange,
    '[2024-08-16 00:00:00+00, infinity)'::tstzrange,
    '{
      "frameworkLabel": "CGST Act Section 74A (Unified 42-month SCN / 12-month order framework)",
      "sec74aStartYear": 2024,
      "firstAppealPreDepositPct": 10,
      "gstatPreDepositPct": 20,
      "unifiedScnMonths": 42,
      "orderMonths": 12
    }'::jsonb,
    'POC_SEED_RATE_GST_74A'
  ),
  (
    'FCRA_CAP',
    'FCRA_ADMIN_EXPENSE_CAP',
    '[2011-05-01, 2020-09-29)'::daterange,
    '[2020-01-01 00:00:00+00, infinity)'::tstzrange,
    '{
      "adminCapPct": 50,
      "subGrantingAllowed": true,
      "primaryBankName": "Designated FCRA Bank Account (Pre-2020 Amendment)"
    }'::jsonb,
    'POC_SEED_RATE_FCRA_PRE2020'
  ),
  (
    'FCRA_CAP',
    'FCRA_ADMIN_EXPENSE_CAP',
    '[2020-09-29, infinity)'::daterange,
    '[2020-09-29 00:00:00+00, infinity)'::tstzrange,
    '{
      "adminCapPct": 20,
      "subGrantingAllowed": false,
      "primaryBankName": "SBI New Delhi Main Branch (11, Sansad Marg)"
    }'::jsonb,
    'POC_SEED_RATE_FCRA_POST2020'
  ),
  (
    'MCA_THRESHOLD',
    'COMPANIES_ACT_THRESHOLDS',
    '[2014-04-01, infinity)'::daterange,
    '[2024-01-01 00:00:00+00, infinity)'::tstzrange,
    '{
      "secretarialAuditPaidUpCr": 50,
      "secretarialAuditTurnoverCr": 250,
      "internalAuditPaidUpCr": 50,
      "internalAuditTurnoverCr": 200,
      "csrTurnoverCr": 1000
    }'::jsonb,
    'POC_SEED_RATE_MCA_2013'
  );
