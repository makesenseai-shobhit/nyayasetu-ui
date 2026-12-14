-- ============================================================================
-- Migration: 0002_seed_poc.sql
-- Purpose: Idempotent seed data for service catalog & bitemporal SCD2 tables
-- ============================================================================

INSERT INTO public.service_catalog (
  code, title, persona_code, layer_code, credit_cost, is_deterministic, description, metadata_json
) VALUES
  -- Citizen / Common Man
  (
    'CITIZEN_EJAGRITI_TRIAGE',
    'e-Jagriti Consumer Eligibility, Forum & Fee Calculator',
    'CITIZEN',
    'LAYER_2',
    0,
    TRUE,
    'Deterministic CPA 2019 Section 69 2-year limitation check, consideration-based DCDRC/SCDRC/NCDRC router, and Rules 2020 statutory fee math.',
    '{"portal": "e-jagriti.gov.in", "tier": "FREEMIUM"}'::jsonb
  ),
  (
    'CITIZEN_EJAGRITI_PACKET',
    'e-Jagriti Filing Packet & Pre-Litigation Notice Pack',
    'CITIZEN',
    'LAYER_2',
    25,
    TRUE,
    'Generates 15-day demand notice, NCH 1915 summary, Index, Proforma CC, Synopsis, Memo of Parties, Complaint + Affidavit checklist (< 10 MB PDF spec).',
    '{"portal": "e-jagriti.gov.in", "tier": "PAID_CREDITS"}'::jsonb
  ),
  -- Individual Advocate
  (
    'ADVOCATE_BNSS531_RESOLVER',
    'BNSS Sec 531 Saving-Clause & Sec 138 Deadline Resolver',
    'SOLO_ADVOCATE',
    'LAYER_1',
    0,
    TRUE,
    'Determines IPC/CrPC vs BNS/BNSS/BSA applicability from Offence Date & FIR Date under Sec 531 BNSS and Art. 20(1), plus Sec 138 30-15-30 deadlines.',
    '{"tier": "FREEMIUM"}'::jsonb
  ),
  (
    'ADVOCATE_PLEADING_PACK',
    'Bilingual Sec 138 / Bail Pleading & Notice Pack',
    'SOLO_ADVOCATE',
    'LAYER_3',
    15,
    TRUE,
    'Produces structured bilingual Notice/Bail/Sec 138 Petition blueprint grounded in verified IPC/BNS crosswalk and saving-clause citations.',
    '{"tier": "PAID_CREDITS"}'::jsonb
  ),
  -- Law Firm
  (
    'LAWFIRM_COMMERCIAL_SLA',
    'Commercial Courts Sec 12A & 120-Day Forfeiture Engine',
    'LAW_FIRM',
    'LAYER_3',
    0,
    TRUE,
    'Deterministic summons-to-Written Statement 30/120-day forfeiture countdown (SCG Contracts) and Sec 12A pre-institution mediation gate.',
    '{"tier": "FREEMIUM"}'::jsonb
  ),
  (
    'LAWFIRM_EFILING3_COMPILER',
    'e-Filing 3.0 Bookmark, Pagination & Conflict Pack',
    'LAW_FIRM',
    'LAYER_3',
    30,
    TRUE,
    'Generates A4 OCR PDF/A checklist, continuous index-matched bookmark tree (<= 25/50 MB splits), Senior Counsel brief outline, and conflict audit.',
    '{"portal": "efiling.ecourts.gov.in", "tier": "PAID_CREDITS"}'::jsonb
  ),
  -- Chartered Accountant (CA)
  (
    'CA_TAX_DIN_ROUTER',
    'IT 1961/2025, GST Sec 74A & DIN Validity Checker',
    'CA',
    'LAYER_1',
    0,
    TRUE,
    'Routes AY/Tax Year across Income-tax Act 1961 & 2025, CGST Sec 73/74 vs 74A, and verifies CBDT Circular 19/2019 mandatory DIN.',
    '{"tier": "FREEMIUM"}'::jsonb
  ),
  (
    'CA_SCN_REPLY_PACK',
    'Tax SCN Reply (DRC-06 / 148A) & Pre-Deposit Pack',
    'CA',
    'LAYER_3',
    20,
    TRUE,
    'Builds point-by-point DRC-06 / ASMT-11 / 148A(b) reply blueprint with Sec 75(4) personal hearing request and 10%/20% APL-01/GSTAT pre-deposit math.',
    '{"tier": "PAID_CREDITS"}'::jsonb
  ),
  -- Company Secretary (CS)
  (
    'CS_FCRA_THRESHOLD_AUDIT',
    'FCRA 20% Admin Cap & MCA Point-in-Time Threshold Check',
    'CS',
    'LAYER_1',
    0,
    TRUE,
    'Deterministic FCRA 2020 20% admin cap + zero sub-granting check, SBI New Delhi account guard, and Companies Act 2013 Sec 135/138/204 thresholds.',
    '{"tier": "FREEMIUM"}'::jsonb
  ),
  (
    'CS_SEBI_FC4_PACK',
    'FC-4 Annual Return, SEBI Reg 30/SDD & MCA Pack',
    'CS',
    'LAYER_3',
    20,
    TRUE,
    'Generates SS-1/SS-2 resolution checklist, SEBI Reg 30/PIT SDD certificate template, and MHA Form FC-4 Dec 31 compliance bundle.',
    '{"tier": "PAID_CREDITS"}'::jsonb
  )
ON CONFLICT (code) DO UPDATE SET
  title = EXCLUDED.title,
  credit_cost = EXCLUDED.credit_cost,
  description = EXCLUDED.description,
  metadata_json = EXCLUDED.metadata_json;

-- Clear and re-seed deterministic SCD2 demonstration records cleanly (idempotent by source_ref_id)
DELETE FROM public.statute_versions_bt WHERE source_ref_id LIKE 'POC_SEED_%';

INSERT INTO public.statute_versions_bt (
  section_key, jurisdiction_code, statute_code, section_number, title,
  applicability_anchor, effective_period, system_period, retrospective_flag,
  judicial_validity_status, body_text, plain_language_summary, amendment_note, source_ref_id
) VALUES
  (
    'IN_CRIM_CHEATING', 'IN', 'IPC_1860', '420',
    'Cheating and dishonestly inducing delivery of property',
    'OFFENCE_DATE',
    '[1862-01-01, 2024-07-01)'::daterange,
    '[2024-01-01 00:00:00+00, infinity)'::tstzrange,
    FALSE, 'VALID',
    'Whoever cheats and thereby dishonestly induces the person deceived to deliver any property... shall be punished with imprisonment up to seven years and fine.',
    'Applies to offences committed before July 1, 2024 under IPC Sec 420 (saved by BNS Sec 358 & Art. 20(1); CrPC procedure applies if FIR pre-dated July 1, 2024 per BNSS Sec 531).',
    'Repealed & replaced by BNS 2023 Sec 318 effective 2024-07-01 with saving clause.',
    'POC_SEED_IPC_420'
  ),
  (
    'IN_CRIM_CHEATING', 'IN', 'BNS_2023', '318(4)',
    'Cheating and dishonestly inducing delivery of property',
    'OFFENCE_DATE',
    '[2024-07-01, infinity)'::daterange,
    '[2024-07-01 00:00:00+00, infinity)'::tstzrange,
    FALSE, 'VALID',
    'Consolidated cheating provisions under Section 318(4) BNS carrying imprisonment up to seven years and fine.',
    'Applies to cheating offences committed on or after July 1, 2024 alongside BNSS 2023 procedure.',
    'Enacted via Bharatiya Nyaya Sanhita, 2023 effective 2024-07-01.',
    'POC_SEED_BNS_318'
  ),
  (
    'IN_IT_SEARCH', 'IN', 'IT_ACT_1961', '132',
    'Search and seizure (Income-tax Act, 1961)',
    'TAX_YEAR',
    '[1962-04-01, 2026-04-01)'::daterange,
    '[2024-01-01 00:00:00+00, infinity)'::tstzrange,
    FALSE, 'VALID',
    'Authorizes search and seizure proceedings for Previous Years / Assessment Years prior to April 1, 2026.',
    'Legacy Income-tax Act, 1961 provision governing FY 2025-26 and prior tax years and pending reassessments.',
    'Replaced prospectively for Tax Years starting 2026-04-01 by Income-tax Act, 2025 Sec 247.',
    'POC_SEED_IT1961_132'
  ),
  (
    'IN_IT_SEARCH', 'IN', 'IT_ACT_2025', '247',
    'Search and seizure (Income-tax Act, 2025)',
    'TAX_YEAR',
    '[2026-04-01, infinity)'::daterange,
    '[2026-04-01 00:00:00+00, infinity)'::tstzrange,
    FALSE, 'VALID',
    'Modernized search and seizure authority under Section 247 of the Income-tax Act, 2025 aligned to the unified Tax Year.',
    'Applies to Tax Years commencing on or after April 1, 2026 (crosswalked from IT Act 1961 Sec 132).',
    'Enacted under Income-tax Act, 2025 (536 sections) effective 2026-04-01.',
    'POC_SEED_IT2025_247'
  ),
  (
    'IN_GST_DEMAND', 'IN', 'CGST_ACT_2017', '73/74',
    'Determination of tax not paid / short paid (FY <= 2023-24)',
    'FINANCIAL_YEAR',
    '[2017-07-01, 2024-04-01)'::daterange,
    '[2024-01-01 00:00:00+00, infinity)'::tstzrange,
    FALSE, 'VALID',
    'Separate non-fraud (Sec 73) and fraud/suppression (Sec 74) demand timelines for financial years up to FY 2023-24.',
    'Applies to GST periods up to FY 2023-24 before Section 74A unification.',
    'Superseded for FY 2024-25 onwards by unified Section 74A CGST Act.',
    'POC_SEED_CGST_73_74'
  ),
  (
    'IN_GST_DEMAND', 'IN', 'CGST_ACT_2017', '74A',
    'Unified determination of tax not paid or short paid (FY >= 2024-25)',
    'FINANCIAL_YEAR',
    '[2024-04-01, infinity)'::daterange,
    '[2024-08-16 00:00:00+00, infinity)'::tstzrange,
    TRUE, 'VALID',
    'Unified 42-month SCN issuance window from annual return due date and 12-month adjudication order window with tiered 10% vs 100% penalties.',
    'Governs GST demands for FY 2024-25 onwards; note retrospective effective alignment to start of FY 2024-25 upon Finance (No. 2) Act 2024 enactment.',
    'Inserted via Finance (No. 2) Act, 2024 (bitemporal example: enacted Aug 2024, effective from FY 2024-25).',
    'POC_SEED_CGST_74A'
  ),
  (
    'IN_FCRA_ADMIN_CAP', 'IN', 'FCRA_2010', '8(1)(b)',
    'Restriction on administrative expenses (Pre-2020 Amendment)',
    'TRANSACTION_DATE',
    '[2011-05-01, 2020-09-29)'::daterange,
    '[2020-01-01 00:00:00+00, infinity)'::tstzrange,
    FALSE, 'VALID',
    'Association shall not defray administrative expenses exceeding fifty per cent of foreign contribution received in that financial year.',
    'Historical 50% administrative expense limit prior to September 29, 2020.',
    'Reduced from 50% to 20% by FCRA Amendment Act, 2020.',
    'POC_SEED_FCRA_50'
  ),
  (
    'IN_FCRA_ADMIN_CAP', 'IN', 'FCRA_2010', '8(1)(b)',
    'Restriction on administrative expenses (20% Cap)',
    'TRANSACTION_DATE',
    '[2020-09-29, infinity)'::daterange,
    '[2020-09-29 00:00:00+00, infinity)'::tstzrange,
    FALSE, 'VALID',
    'Association shall not defray administrative expenses exceeding twenty per cent of foreign contribution received in that financial year.',
    'Strict 20% administrative cap effective September 29, 2020 alongside mandatory SBI New Delhi Main Branch receipt account and sub-granting ban.',
    'FCRA Amendment Act, 2020 effective 2020-09-29.',
    'POC_SEED_FCRA_20'
  );

DELETE FROM public.case_state_history_scd2 WHERE source_ref_id LIKE 'POC_SEED_%';

INSERT INTO public.case_state_history_scd2 (
  canonical_case_id, forum_type, case_title, valid_from, valid_to,
  is_current, procedural_stage, precedent_treatment, summary_note, source_ref_id
) VALUES
  (
    'SC-2022-PATIL-12A', 'SC', 'Patil Automation Pvt. Ltd. v. Rakheja Engineers Pvt. Ltd.',
    '2022-08-17', NULL, TRUE, 'FINAL_JUDGMENT', 'GOOD_LAW',
    'Held Commercial Courts Act Section 12A pre-institution mediation mandatory prospectively from 20-08-2022; suits without urgent interim relief liable to Order VII Rule 11 rejection.',
    'POC_SEED_CASE_PATIL'
  ),
  (
    'DELHC-2023-BRANDIX-DIN', 'HC', 'CIT v. Brandix Mauritius Holdings Ltd.',
    '2023-03-20', NULL, TRUE, 'FINAL_JUDGMENT', 'GOOD_LAW',
    'Affirmed that orders/notices issued without a mandatory DIN under CBDT Circular No. 19/2019 are invalid and non est; subsequent regularization cannot cure void inception.',
    'POC_SEED_CASE_BRANDIX'
  ),
  (
    'SC-2019-SCG-120D', 'SC', 'SCG Contracts (India) Pvt. Ltd. v. K.S. Chamankar Infrastructure Pvt. Ltd.',
    '2019-02-12', NULL, TRUE, 'FINAL_JUDGMENT', 'GOOD_LAW',
    'Confirmed mandatory 120-day absolute forfeiture of defendant Written Statement filing right in commercial suits under amended Order VIII Rule 1 CPC.',
    'POC_SEED_CASE_SCG'
  );
