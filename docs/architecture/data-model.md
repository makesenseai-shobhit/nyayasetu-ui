# 5. Canonical Data Model & Storage Strategy

## 5.1 Storage Separation Principle

The platform separates transactional consistency, high-dimensional semantic retrieval, and immutable binary provenance across three specialized stores:

| Store | Technology | Role & Design Conventions |
| :--- | :--- | :--- |
| **Transactional & Relational Store** | **PostgreSQL 16+** | Authoritative system of record for users, statutes, cases, dockets, citations, verification records, workspaces, and billing.<br>• **Primary Key Convention:** `BIGINT GENERATED ALWAYS AS IDENTITY` for high-volume relational entities (`statutes`, `cases`, `case_orders`, `citation_edges`) to minimize index bloat; `UUID` (`gen_random_uuid()`) for externally exposed security-sensitive entities (`users`, `case_rooms`, `handoff_tokens`, `payment_transactions`).<br>• **Auditability:** Every table includes `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` and `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` maintained by a shared `BEFORE UPDATE` trigger, plus explicit SQL `COMMENT ON TABLE/COLUMN` annotations. |
| **Dedicated Vector & Hybrid Search Store** | **Qdrant or OpenSearch** *(separated from transactional DB)* | Stores chunk embeddings, rhetorical role metadata, BM25 sparse vectors, and jurisdiction/date/tenant payload indexes for sub-second hybrid retrieval. |
| **Immutable Object Storage** | **AWS S3** *(India Region `ap-south-1`)* | Stores raw fetched court PDFs/HTML snapshots, citizen evidence uploads (SSE-KMS encrypted), OCR JSON outputs, and generated filing packets. |

---

## 5.2 Core Relational Tables (DDL Blueprint for Coding Agent)

### Conceptual Entity-Relationship Overview

```mermaid
erDiagram
    jurisdictions ||--o{ statutes : governs
    jurisdictions ||--o{ regulatory_instruments : issues
    jurisdictions ||--o{ cases : adjudicates
    jurisdictions ||--o{ users : scopes
    statutes ||--o{ statute_sections : contains
    statute_sections ||--o{ statute_mappings : maps_legacy_to_new
    cases ||--o{ case_orders : records
    cases ||--o{ citation_edges : cites
    users ||--o| professional_profiles : verifies
    users ||--o{ citizen_dispute_cases : initiates
    citizen_dispute_cases ||--o{ evidence_documents : attaches
    users ||--o{ public_qa_questions : asks
    public_qa_questions ||--o{ public_qa_answers : receives
    users ||--o{ case_rooms : participates_in
    citizen_dispute_cases ||--o{ case_rooms : hands_off_to
    case_rooms ||--o{ case_room_messages : contains
```

---

### A. Jurisdiction & Legal Knowledge Graph

1. **`jurisdictions`**
   - `id` (`SMALLINT PK`)
   - `code` (`VARCHAR(12) UNIQUE`, e.g., `IN`, `SG`)
   - `name`
   - `legal_system`
   - `currency_code`
   - `default_timezone`
   - `ethics_policy_json` (`JSONB`)
   - `pack_config_json` (`JSONB`)
   - `is_active` (`BOOLEAN`)

2. **`statutes`**
   - `id` (`BIGINT PK`)
   - `jurisdiction_id` (`FK → jurisdictions.id`)
   - `canonical_code` (`VARCHAR(64) UNIQUE`)
   - `title`, `short_title`
   - `category` (`CRIMINAL`, `CIVIL`, `CONSUMER`, `TAX`, `CORPORATE`)
   - `enacted_date`, `effective_date`
   - `status` (`ACTIVE`, `AMENDED`, `REPEALED`)
   - `replaces_statute_id` (`FK → statutes.id`, nullable)
   - `source_url`
   - `metadata_json` (`JSONB`)

3. **`statute_sections`**
   - `id` (`BIGINT PK`)
   - `statute_id` (`FK → statutes.id`)
   - `section_number` (`VARCHAR(32)`), `chapter`, `heading`
   - `body_text` (`TEXT`), `plain_language_summary` (`TEXT`)
   - `effective_from` (`DATE`), `effective_to` (`DATE`, nullable)
   - `version_no` (`INT`)
   - `raw_s3_uri`

4. **`statute_mappings`**
   - `id` (`BIGINT PK`)
   - `legacy_section_id` (`FK → statute_sections.id`)
   - `new_section_id` (`FK → statute_sections.id`)
   - `mapping_type` (`EQUIVALENT`, `MODIFIED`, `SPLIT`, `MERGED`, `OMITTED`)
   - `change_summary` (`TEXT`)

5. **`regulatory_instruments`**
   - `id` (`BIGINT PK`)
   - `jurisdiction_id` (`FK → jurisdictions.id`)
   - `regulator` (`MCA`, `SEBI`, `RBI`, `CBIC`, `CBDT`, `IBBI`, `ICAI`)
   - `instrument_type` (`CIRCULAR`, `NOTIFICATION`, `RULE`, `MASTER_DIRECTION`, `ORDER`)
   - `ref_number`, `issue_date`, `effective_date`
   - `title`, `summary_text`
   - `amends_statute_id` (`FK → statutes.id`, nullable)
   - `superseded_by_id` (`FK → regulatory_instruments.id`, nullable)
   - `impacted_entities_json` (`JSONB`)
   - `raw_pdf_s3_uri`

6. **`cases`**
   - `id` (`BIGINT PK`)
   - `jurisdiction_id` (`FK → jurisdictions.id`)
   - `forum_type` (`SC`, `HC`, `DISTRICT`, `CONSUMER_NCDRC`, `CONSUMER_SCDRC`, `CONSUMER_DCDRC`, `ITAT`, `NCLT`, `NCLAT`, `CESTAT`, `SAT`, `DRT`)
   - `court_name`, `bench`
   - `canonical_case_id` (`VARCHAR(128)`, e.g., CNR or `e-Jagriti` ID)
   - `case_number`, `case_title`
   - `filing_date`, `decision_date`, `status`, `next_hearing_date`, `disposition`
   - `linked_entity_ids` (`TEXT[]` for `CIN`/`LLPIN`)
   - `source_system`, `raw_metadata_json` (`JSONB`)
   - **Unique Constraint:** `(jurisdiction_id, forum_type, canonical_case_id)`

7. **`case_orders`**
   - `id` (`BIGINT PK`)
   - `case_id` (`FK → cases.id`)
   - `order_date`
   - `order_type` (`INTERIM`, `FINAL`, `JUDGMENT`)
   - `raw_pdf_s3_uri`
   - `ocr_status` (`PENDING`, `COMPLETED`, `FAILED`)
   - `extracted_text` (`TEXT`)
   - `rhetorical_chunks_json` (`JSONB` — OpenNyAI tagged Facts/Ratio/Precedent/Statute)
   - `ai_summary` (`TEXT`)
   - `quantum_awarded_json` (`JSONB`)

8. **`citation_edges`**
   - `id` (`BIGINT PK`)
   - `source_case_id` (`FK → cases.id`)
   - `target_type` (`CASE`, `STATUTE_SECTION`, `REGULATORY_INSTRUMENT`)
   - `target_id` (`BIGINT`)
   - `treatment` (`CITED`, `AFFIRMED`, `DISTINGUISHED`, `OVERRULED`, `RELIED_UPON`)
   - `confidence_score` (`NUMERIC(4,3)`)

---

### B. Users, Verification & Citizen Consumer Filing

9. **`users`**
   - `id` (`UUID PK`)
   - `email` (`UNIQUE`), `phone_e164`, `full_name`, `role_code`, `preferred_language`
   - `jurisdiction_id` (`FK → jurisdictions.id`)
   - `dpdp_consent_version`, `dpdp_consented_at`, `is_active`

10. **`professional_profiles`**
    - `id` (`UUID PK`)
    - `user_id` (`UUID FK UNIQUE → users.id`)
    - `profession_type` (`ADVOCATE`, `CA`, `CS`)
    - `registration_number` (`VARCHAR(64)` — Bar/ICAI/ICSI ID), `issuing_body`
    - `verification_status` (`PENDING`, `VERIFIED`, `REJECTED`, `SUSPENDED`)
    - `verified_at`, `verified_by` (`UUID FK → users.id`)
    - `factual_particulars_json` (`JSONB` — strictly validated against jurisdiction ethics schema)
    - `practice_areas` (`TEXT[]`), `service_cities` (`TEXT[]`), `languages` (`TEXT[]`)
    - `rotation_seed` (`INT`)

11. **`citizen_dispute_cases`**
    - `id` (`UUID PK`)
    - `citizen_user_id` (`UUID FK → users.id`)
    - `jurisdiction_id` (`FK → jurisdictions.id`)
    - `dispute_type` (`CONSUMER`, `CHEQUE_BOUNCE`, `TENANCY`, `EMPLOYMENT`, `RTI`)
    - `status` (`TRIAGE`, `NOTICE_SENT`, `FILING_READY`, `FILED_SELF`, `HANDED_OFF`, `CLOSED`)
    - `intake_facts_json` (`JSONB`)
    - `cause_of_action_date` (`DATE`)
    - `consideration_amount` (`NUMERIC(14,2)`)
    - `determined_forum`, `computed_fee` (`NUMERIC(10,2)`), `limitation_status`
    - `generated_pack_s3_uri`
    - `linked_external_case_id` (`BIGINT FK → cases.id`, nullable)

12. **`evidence_documents`**
    - `id` (`UUID PK`)
    - `owner_user_id` (`UUID FK → users.id`)
    - `parent_type` (`CITIZEN_DISPUTE`, `PRO_MATTER`, `CASE_ROOM`)
    - `parent_id` (`UUID`)
    - `annexure_label` (`VARCHAR(32)`)
    - `original_filename`, `mime_type`, `s3_uri`
    - `ocr_text` (`TEXT`), `extracted_events_json` (`JSONB`)
    - `pii_redacted_s3_uri`

---

### C. Ecosystem Q&A, Handoff & Shared Case Rooms

13. **`public_qa_questions` & `public_qa_answers`**
    - Anonymized citizen questions: `id`, `jurisdiction_id`, `category`, `title`, `body_sanitized`, `status`
    - Verified professional answers: `id`, `question_id`, `professional_user_id`, `answer_text`, `citation_refs_json`, `ethics_moderation_status`

14. **`case_rooms`**
    - `id` (`UUID PK`)
    - `jurisdiction_id` (`FK → jurisdictions.id`)
    - `initiated_by_citizen_id` (`UUID FK → users.id`)
    - `professional_user_id` (`UUID FK → users.id`)
    - `source_dispute_id` (`UUID FK → citizen_dispute_cases.id`, nullable)
    - `status` (`INVITED`, `ACTIVE`, `REVOKED_BY_CITIZEN`, `ARCHIVED`)
    - `shared_scope_json` (`JSONB` — granular flags for what the citizen shared)
    - `linked_case_id` (`BIGINT FK → cases.id`, nullable)

15. **`case_room_messages` & `audit_logs`**
    - Encrypted message stream (`case_room_messages`)
    - Immutable compliance audit log (`audit_logs`: `actor_id`, `action`, `resource_type`, `resource_id`, `ip_hash`, `metadata_json`, `created_at`)

---

## 5.3 Bitemporal & SCD Type 2 Data Warehouse Modeling (Laws & Cases)

All five customer segments share one foundational data requirement: **never overwrite legal, statutory, regulatory, or case history in place.** Actions committed in the past must be evaluated against the law and judicial reality applicable at the relevant legal anchor date—while still handling **retrospective amendments**, **repeals with saving clauses**, **prospective vs. ab initio court rulings**, and **multi-year case state evolution**.

### Why Bitemporal SCD Type 2 (Two Orthogonal Timelines)

Standard SCD Type 2 tracks one timeline (`effective_from` / `effective_to`). Legal and tax intelligence requires **bitemporal modeling** across two independent axes:

| Timeline Axis | Columns | Legal Meaning |
| :--- | :--- | :--- |
| **Valid / Effective Time** | `effective_from`, `effective_to` *(or `DATERANGE`)* | When a statute version, tax rate, MCA threshold, or case state legally applied in the real world (including backdated retrospective start dates or future *vacatio legis* commencement dates). |
| **System / Assertion Time** | `system_from`, `system_to` *(or `TSTZRANGE`)* + `gazette_published_at` | Append-only knowledge timeline recording when an amendment, circular, judgment, or docket update was published and ingested into our warehouse. Rows are **never deleted or overwritten**; corrections/retroactive updates close `system_to` on the prior slice and append a new slice. |

### Five Real-World Temporal Scenarios Resolved Deterministically

1. **Historical Event Evaluation:** A contract signed in 2022, an offence committed in May 2024, or an assessment for AY 2024–25 queries the exact statutory text, TDS rate, or consumer fee slab in force on that anchor date.
2. **Retrospective Amendments (Backdating):** When Parliament or a Ministry issues an amendment on Date `T2` stating it applies retrospectively from Date `T1`:
   - `system_from = T2`, `effective_from = T1`.
   - Querying *(Valid = `T1+10d`, System = `NOW`)* returns the **retrospectively amended law** currently governing that past period.
   - Querying *(Valid = `T1+10d`, System = `T1+10d`)* returns **what the law appeared to be at that earlier date** (critical for malpractice audits, administrative fairness, and litigation challenges).
3. **Repeals with Statutory Saving Clauses:** Repealed laws rarely vanish cleanly:
   - **Criminal Transition (`BNSS Sec 531` & `BNS Sec 358`):** Evaluated via dual anchors (`offence_date` for substantive liability under **Article 20(1)** + `fir_registration_date` / `pending_stage_on_2024_07_01` for procedural code **CrPC vs BNSS**).
   - **Direct Tax Transition (`Income-tax Act 1961 → 2025`):** Anchored on `tax_year` / `financial_year` (`≤ FY 2025-26` → 1961 Act; `≥ Tax Year 2026-27` starting April 1, 2026 → 2025 Act).
   - **GST Demand Framework (`CGST Sec 73/74 → Sec 74A`):** Anchored on Financial Year (`≤ FY 2023-24` → Sec 73/74; `≥ FY 2024-25` → Sec 74A).
4. **Judicial Invalidation & Prospective Overruling:** When a High Court or Supreme Court strikes down a rule *void ab initio* vs declares a rule prospectively (e.g., *Patil Automation* on Commercial Courts Act Sec 12A), a new `system_from` slice marks `judicial_validity_status` (`STRUCK_DOWN_AB_INITIO` vs `PROSPECTIVELY_INVALIDATED`) without erasing historical text.
5. **Case & Precedent Evolution (`SCD Type 2`):** Both active dockets (stage transitions, interim stays granted/vacated, remands, appeals) and judicial precedents (`GOOD_LAW` → `DISTINGUISHED` → `OVERRULED`) preserve full time-series history.

```mermaid
flowchart TB
    Q["Point-in-Time Legal Query\n(statute/case, anchor_dates, valid_at, system_at)"]
    RULE["1. Applicability & Saving-Clause Engine\nChecks saving clauses (e.g., BNSS Sec 531,\nIT 1961 vs 2025, GST 73/74 vs 74A)"]
    BT["2. Bitemporal SCD Type 2 Filter\neffective_period @> valid_at\nAND system_period @> system_at"]
    PREC["3. Precedent & Case State SCD2 Join\nResolves judicial validity & case stage\nas of valid_at / system_at"]
    OUT["Deterministic Versioned Text + Amendment Lineage + Judicial Status"]

    Q --> RULE --> BT --> PREC --> OUT
```

### D. Bitemporal & SCD Type 2 Warehouse Tables (Tables 16–20)

16. **`statute_section_versions_bt`** *(Bitemporal versioned text of every statutory section & regulatory rule)*
    - `version_id` (`BIGINT PK`)
    - `section_identity_id` (`BIGINT NOT NULL` — logical section key stable across amendments)
    - `statute_id` (`FK → statutes.id`)
    - `effective_period` (`DATERANGE NOT NULL` — Valid Time `[effective_from, effective_to)`)
    - `system_period` (`TSTZRANGE NOT NULL` — Transaction Time `[system_from, system_to)`)
    - `applicability_anchor` (`VARCHAR(32)` — e.g., `OFFENCE_DATE`, `FIR_DATE`, `TAX_YEAR`, `SUPPLY_DATE`, `FILING_DATE`)
    - `amendment_instrument_id` (`BIGINT FK → regulatory_instruments.id`, nullable)
    - `retrospective_flag` (`BOOLEAN NOT NULL DEFAULT FALSE`)
    - `judicial_validity_status` (`VARCHAR(32)` — `VALID`, `READ_DOWN`, `STRUCK_DOWN_AB_INITIO`, `PROSPECTIVELY_OVERRULED`)
    - `body_text` (`TEXT`), `plain_language_summary` (`TEXT`), `change_diff_json` (`JSONB`)
    - `is_current_system` (`BOOLEAN GENERATED ALWAYS AS (upper_inf(system_period)) STORED`)

17. **`rate_and_threshold_schedules_scd2`** *(Point-in-time deterministic parameters for CAs, CSs, Law Firms & Citizens)*
    - `id` (`BIGINT PK`)
    - `jurisdiction_id` (`FK → jurisdictions.id`)
    - `schedule_domain` (`TDS_RATE`, `GST_RATE`, `IT_SLAB`, `CPA_FEE`, `COURT_FEE`, `MCA_THRESHOLD`, `FCRA_CAP`, `SEBI_LIMIT`)
    - `rule_code` (`VARCHAR(64)` — e.g., `TDS_194C_IND`, `CPA_DCDRC_LIMIT`, `FCRA_ADMIN_CAP`)
    - `effective_period` (`DATERANGE NOT NULL`), `system_period` (`TSTZRANGE NOT NULL`)
    - `parameters_json` (`JSONB` — typed thresholds, percentages, caps, exemptions)
    - `source_instrument_id` (`BIGINT FK → regulatory_instruments.id`, nullable)

18. **`applicability_saving_rules`** *(Deterministic transition & saving-clause decision rules)*
    - `id` (`BIGINT PK`)
    - `jurisdiction_id` (`FK → jurisdictions.id`)
    - `transition_code` (`VARCHAR(64)` — e.g., `CRPC_TO_BNSS_SEC531`, `IPC_TO_BNS_ART20`, `IT1961_TO_IT2025`, `GST_73_74_TO_74A`)
    - `legacy_statute_id` (`FK`), `new_statute_id` (`FK`)
    - `cutoff_date` (`DATE`), `anchor_evaluation_expr` (`JSONB` — deterministic rule AST)
    - `citation_basis` (`TEXT` — e.g., `Section 531(2)(a) BNSS; Article 20(1) Constitution of India`)

19. **`case_state_history_scd2`** *(SCD Type 2 timeline for every tracked court/tribunal/consumer matter)*
    - `history_id` (`BIGINT PK`)
    - `case_id` (`FK → cases.id`)
    - `valid_from` (`TIMESTAMPTZ NOT NULL`), `valid_to` (`TIMESTAMPTZ`, nullable)
    - `is_current` (`BOOLEAN NOT NULL DEFAULT TRUE`)
    - `procedural_stage`, `bench`, `interim_relief_status` (`NONE`, `STAY_GRANTED`, `STAY_VACATED`, `STATUS_QUO`)
    - `next_hearing_date`, `last_order_id` (`BIGINT FK → case_orders.id`, nullable)
    - `source_system`, `raw_snapshot_s3_uri`

20. **`precedent_treatment_history_scd2`** *(Point-in-time good-law audit trail for every judgment)*
    - `id` (`BIGINT PK`)
    - `target_case_id` (`FK → cases.id`)
    - `treatment` (`GOOD_LAW`, `AFFIRMED`, `DISTINGUISHED`, `OVERRULED`, `PROSPECTIVELY_OVERRULED`, `PER_INCURIAM`)
    - `by_case_id` (`FK → cases.id`, nullable)
    - `effective_period` (`DATERANGE NOT NULL`), `system_period` (`TSTZRANGE NOT NULL`)

### Canonical Bitemporal Lookup Pattern (SQL Reference)

```sql
-- Resolve the exact statutory version applicable on a historical anchor date
-- as known by the system at a specific audit timestamp (default: NOW()).
SELECT
    v.section_identity_id,
    v.body_text,
    v.retrospective_flag,
    v.judicial_validity_status,
    v.effective_period,
    v.system_period
FROM statute_section_versions_bt AS v
WHERE v.section_identity_id = :section_identity_id
  AND v.effective_period @> :anchor_valid_date::date
  AND v.system_period @> COALESCE(:as_of_system_ts, NOW());
```

---

### E. Flywheel Telemetry & Build-Time Governance

21. **`intent_gap_events`** *(Tracks runtime intent-below-threshold & capability gaps feeding the Build-Time Deep Agent Flywheel)*
    - `id` (`UUID PK`)
    - `jurisdiction_id` (`FK → jurisdictions.id`)
    - `customer_segment` (`LAW_FIRM`, `SOLO_ADVOCATE`, `CA`, `CS`, `CITIZEN`)
    - `sanitized_query_summary` (`TEXT` — DPDP-scrubbed, zero PII)
    - `top_detected_intent` (`VARCHAR(128)`), `confidence_score` (`NUMERIC(4,3)`), `threshold_applied` (`NUMERIC(4,3)`)
    - `gap_type` (`INTENT_BELOW_THRESHOLD`, `UNSUPPORTED_CAPABILITY`, `MISSING_DATA_PIPELINE`, `MISSING_RULE_MODULE`)
    - `cluster_key` (`VARCHAR(64)` — deduplicates recurring unmet needs)
    - `deep_agent_pr_url` (`TEXT nullable`), `human_reviewer_id` (`UUID FK → users.id`, nullable)
    - `review_status` (`LOGGED`, `PR_GENERATED`, `IN_HUMAN_REVIEW`, `CHANGES_REQUESTED`, `APPROVED`, `DEPLOYED`, `REJECTED`)
    - `deployed_release_tag` (`VARCHAR(64)`, nullable)
