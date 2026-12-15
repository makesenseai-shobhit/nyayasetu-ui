# 12. Current Implementation Status & Living Next-Steps Plan

> **Living Handoff Document:** Always update this file after completing any milestone so any engineer or coding agent can immediately see what is already built, verified, and queued next.

**Last Updated:** `2026-12-15` · **Active Milestone Completed:** `M1 — Working Next.js PostgreSQL POC + Gap Closure`

---

## 12.1 Current Verified Baseline (`M1` Complete)

| Area | Status | Implemented Artifacts & Capabilities |
| :--- | :---: | :--- |
| **PostgreSQL + Supabase-Portable Schema** | **Done (POC)** | 12 tables across [`0001_init_poc.sql`](../../supabase/migrations/0001_init_poc.sql), [`0002_seed_poc.sql`](../../supabase/migrations/0002_seed_poc.sql), and [`0003_seed_rate_schedules.sql`](../../supabase/migrations/0003_seed_rate_schedules.sql) (`profiles`, `local_auth_credentials`, `credit_ledger`, `referral_events`, `service_catalog` [10 services], `service_executions`, `statute_versions_bt` [8 bitemporal rows], `rate_schedules_scd2` [12 SCD2 rows], `case_state_history_scd2` [3 precedent rows], `intent_gap_events`, `dpdp_consents`, `audit_logs`), plus [`supabase_rls_template.sql`](../../supabase/supabase_rls_template.sql). |
| **JurisdictionPack (`IN`) & Ethics CI Guardrails** | **Done (Core)** | [`src/config/jurisdiction-pack.ts`](../../src/config/jurisdiction-pack.ts) defines `IN_JURISDICTION_PACK`, `JurisdictionEthicsPolicy` (no paid ranking/star ratings/bidding/commissions), recursive prohibited-field detector/stripper (`star_rating`, `review_count`, `is_sponsored`, `boost_score`, `win_rate`, `referral_fee`), and [`src/lib/rate-schedules.ts`](../../src/lib/rate-schedules.ts) loads active `rate_schedules_scd2` rows per anchor date. |
| **5 Persona Deterministic Engines** | **Done (POC)** | [`src/lib/deterministic-engines.ts`](../../src/lib/deterministic-engines.ts) + [`/api/services/execute`](../../src/app/api/services/execute/route.ts): Citizen `e-Jagriti` triage & fee calculator, Advocate BNSS Sec 531 & NI 138 resolver, Law Firm Commercial Courts Sec 12A & 120-day forfeiture engine, CA IT 1961/2025 + GST 73/74 vs 74A + DIN checker, and CS FCRA 50%/20% cap (date-aware) + MCA thresholds. |
| **Deliverable Generators (`.pdf` / `.docx` / `.zip`)** | **Done (POC)** | [`src/lib/document-generators.ts`](../../src/lib/document-generators.ts) + [`/api/services/executions/[id]/download`](../../src/app/api/services/executions/%5Bid%5D/download/route.ts): generates A4 PDFs (`<= 10 MB`), editable `.docx` drafts/notices, and verified `.zip` filing bundles (`<= 20 MB`) with `DELIVERABLE_DOWNLOADED` audit logging. |
| **Bitemporal SCD Type 2 API & UI** | **Done (POC)** | [`/api/bitemporal/query`](../../src/app/api/bitemporal/query/route.ts) + Historical Law Lookup tab in [`WorkspaceClient.tsx`](../../src/components/WorkspaceClient.tsx): exposes both `validAt` and `systemAt` axes, 5 temporal paradox presets (including CGST 74A retrospective effect & pre-2020 FCRA), and renders statutes, precedents, and active rate schedules. |
| **DPDP Privacy, Credits & Multilingual UI** | **Done (POC)** | Cookie auth + referral credit ledger, DPDP consent ledger, 1-click JSON export (`/api/me/export`), right-to-erasure (`DELETE /api/me`), PII-scrubbed `intent_gap_events`, and persistent 9-language UI (`en`, `hi`, `te`, `ta`, `mr`, `bn`, `gu`, `kn`, `ml`) via [`src/config/i18n.ts`](../../src/config/i18n.ts) + [`/api/preferences/language`](../../src/app/api/preferences/language/route.ts) + `PATCH /api/me`. |
| **Automated Test Suite** | **Done (23 tests)** | Vitest suites under `tests/` covering deterministic engines (`12`), auth & credits (`4`), CI ethics guardrails (`3`), bitemporal schedules (`2`), and PDF/DOCX/ZIP deliverables (`2`). |

---

## 12.2 Epic Progress Matrix (FRD Alignment)

| Roadmap Epic | FRD Link | Status | What Exists vs. What Remains |
| :--- | :--- | :---: | :--- |
| **Epic 1.1** — Core Schema, Vector Store, S3, `JurisdictionPack` | [Data Model](../architecture/data-model.md) | **Partial** | `JurisdictionPack ('IN')` + 12 POC tables live. Still needed: full knowledge graph (`jurisdictions`, `statutes`, `statute_sections`, `statute_mappings`, `regulatory_instruments`, `cases`, `case_orders`, `citation_edges`), Vector Store (`pgvector` / Qdrant / OpenSearch), and S3 (`ap-south-1`). |
| **Epic 1.2** — Tier 1 Historical ETL & OpenNyAI Tagging | [Ingestion](../architecture/ingestion-pipeline.md) | **Not Started** | Need Bare Act XML/HTML loader, IPC↔BNS & IT 1961↔2025 full crosswalk tables, and SC/HC/ITAT/NCLT judgment ingestion + OpenNyAI rhetorical role chunking. |
| **Epic 1.3** — Hybrid Search API, Bounded AI & Critic Gate | [FR-01](../functional-requirements/fr-01-knowledge-engine.md) | **Not Started** | Need `POST /api/v1/in/search/hybrid` (Vector + BM25 + RRF), LLM Intent/Slot extractor replacing keyword rules, dual-mode (`citizen`/`practitioner`) generator, and synchronous **Verification Critic Gate**. |
| **Epic 1.4** — Public Web Portal & Drafting MVP | [FR-03](../functional-requirements/fr-03-drafting-studio.md) | **Partial** | Public 5-persona landing + drilldown pages and downloadable draft skeletons exist. Still needed: SEO statute/case pages, interactive Drafting Studio editor, and Clause Copilot. |
| **Epic 1.5** — Confidence Gating & `intent_gap_events` | [AI Agents](../architecture/ai-agents.md) | **Partial** | PII-scrubbed logging to `intent_gap_events` works end-to-end; need cluster deduplication (`cluster_key`), confidence telemetry, and Build-Time Deep Agent PR webhook/automation. |
| **Epic 2.1** — Deterministic Consumer Triage & Fees | [FR-02](../functional-requirements/fr-02-citizen-ejagriti.md) | **Done (POC)** | Section 69 2-year limit, DCDRC/SCDRC/NCDRC router, and Rules 2020 fees live via `rate_schedules_scd2`. Still needed: PIN-to-bench territorial mapping table. |
| **Epic 2.2** — Evidence Vault, OCR & `e-Jagriti` Bundle | [FR-02](../functional-requirements/fr-02-citizen-ejagriti.md) | **Partial** | PDF/DOCX/ZIP bundle generator (`<= 10 MB`) live; need file upload vault (S3), multilingual OCR + Vision extraction, and annexure auto-merging. |
| **Epic 2.3** — Tier 2 Live Docket Sync & Digests | [FR-04](../functional-requirements/fr-04-litigation-docket.md) | **Not Started** | Need eCourts CNR / `e-Jagriti` / ITAT / NCLT sync workers, order OCR alerts, and WhatsApp/Email morning cause-list digests. |
| **Epic 2.4** — CA Tax SCN Analyzer & Tier 3 Radar | [FR-06](../functional-requirements/fr-06-tax-corporate-compliance.md) | **Partial** | Deterministic IT 1961/2025, GST 73/74 vs 74A, DIN check, FCRA 20%/50% cap, and MCA checks live; need SCN PDF OCR parser and 6-hr MCA/SEBI/CBIC/CBDT/RBI feed radar. |
| **Epic 2.5** — Intent-Gap → Build-Time Deep Agent Flywheel | [AI Agents](../architecture/ai-agents.md) | **Not Started** | Need automated PR synthesis workflow + HITL reviewer console. |
| **Epic 3.1–3.3** — Verified Directory, Q&A & Case Rooms | [FR-07](../functional-requirements/fr-07-ethics-discovery-caseroom.md) | **Partial** | Ethics policy config & CI guardrails implemented (`IN`); need `professional_profiles`, `PLATFORM_VERIFIER` workflow, Q&A Hub, and revocable encrypted `case_rooms`. |
| **Epic 4.1–4.2** — Strategy Agent & Multi-Jurisdiction SDK | [FR-08](../functional-requirements/fr-08-strategy-benchmarking.md) / [FR-09](../functional-requirements/fr-09-multi-jurisdiction.md) | **Partial** | `JurisdictionPack` interface started (`IN`); Devil's Advocate, Quantum Benchmarking, and `SG`/`UK`/`AE-DIFC` packs remain for Phase 4. |

---

## 12.3 Recommended Next Steps (Milestone Plan)

### Next Up — Milestone `M2`: Layer 1 Knowledge Engine, Full Schema & Verification Critic (`Phase 1`, Epics 1.1–1.3)

1. **Ticket M2.1 — Canonical Knowledge Graph Migration (`0004_knowledge_graph.sql`)**
   - Add core FRD tables from [Canonical Data Model](../architecture/data-model.md): `jurisdictions`, `statutes`, `statute_sections`, `statute_mappings` (full IPC↔BNS, CrPC↔BNSS, IEA↔BSA, IT 1961↔2025 crosswalks), `regulatory_instruments`, `cases`, `case_orders`, `citation_edges`, and `applicability_saving_rules`.
   - Enable `pgvector` (or wire external Qdrant/OpenSearch client) + Postgres `tsvector` GIN indexes for local/Supabase hybrid search (`Vector + BM25 + RRF`).
2. **Ticket M2.2 — Tier 1 Corpus Bootstrap Script (`scripts/ingest-bare-acts.mjs` / Python ETL)**
   - Seed starter Indian Bare Acts (CPA 2019, BNS/BNSS/BSA, IPC/CrPC/IEA crosswalks, CGST Act, Income-tax Act 1961 & 2025, FCRA, Companies Act 2013) and landmark precedents with `source_ref_id` provenance and chunk embeddings.
3. **Ticket M2.3 — Hybrid Search & Point-in-Time REST API (`/api/v1/in/...`)**
   - Implement `POST /api/v1/in/search/hybrid` and `GET /api/v1/in/statutes/{statute_code}/sections/{section_no}?as_of=YYYY-MM-DD` matching the [Starter REST API Contract](../architecture/api-contract.md).
   - Build a clean Layer 1 Search UI page (`/search`) with `Citizen` (plain-language) vs. `Practitioner` (verbatim ratio + treatment badge) mode toggle and side-by-side statute crosswalk diff view.
4. **Ticket M2.4 — Bounded Runtime AI + Mandatory Verification Critic Gate**
   - Upgrade `classifyIntentDeterministic` into a hybrid **Router & Slot Extractor** (LLM when configured with deterministic keyword fallback).
   - Implement the synchronous **Verification Critic Gate** ([Section 6.3](../architecture/ai-agents.md#63-mandatory-verification-critic-rules-zero-hallucination-gate)) that verifies every cited section/case ID against retrieved records, checks `citation_edges` for `OVERRULED` judgments, and blocks unverified claims before returning responses.
5. **Ticket M2.5 — Cloud Readiness (`Supabase ap-south-1` + Optional Auth Adapter)**
   - Decide whether to keep server-side Postgres sessions + `service_role` DB access or switch browser auth to Supabase Auth JWTs activating [`supabase_rls_template.sql`](../../supabase/supabase_rls_template.sql).
   - Add Playwright E2E smoke tests (`register -> execute paid pack -> download PDF/DOCX/ZIP -> bitemporal lookup`) and GitHub Actions CI (`test`, `test:ethics`, `typecheck`, `lint`, `build`).

### Subsequent Milestones (Queued After `M2`)
- **Milestone `M3` (`Phase 2`):** Citizen Multimodal Evidence Vault + S3 (`ap-south-1`) upload + OCR extraction + PIN-to-Consumer Commission directory + Tax SCN PDF parser (`FR-02`, `FR-05`, `FR-06`).
- **Milestone `M4` (`Phase 2–3`):** Tier 2 Live Docket Sync (`eCourts` CNR / `e-Jagriti` / `ITAT` / `NCLT`) + Tier 3 Regulatory Change Radar + Neutral Verified Professional Directory & Encrypted Case Rooms (`FR-04`, `FR-06`, `FR-07`).

---

## 12.4 Open Decisions Before Starting `M2`

1. **Vector & Hybrid Search Backend:** Start with `pgvector` + Postgres `tsvector` inside the same Supabase/PostgreSQL instance for zero extra infra, or stand up a dedicated Qdrant/OpenSearch instance immediately?
2. **LLM Provider & Runtime:** Use Gemini API directly from Next.js TypeScript server routes for Bounded Runtime AI (slot extraction + grounded synthesis + Verification Critic), or introduce a Python FastAPI AI/ETL worker service alongside Next.js?
3. **Deployment & Auth Target:** Keep custom HTTP-only session cookies with Supabase Postgres (`ap-south-1`), or migrate auth to Supabase Auth JWTs + RLS?

---

## 12.5 Session Progress Log

| Date | Milestone / Scope | Key Changes | Verification |
| :--- | :--- | :--- | :--- |
| **2026-12-15** | `M1` — POC Hardening & Gap Closure | Seeded `rate_schedules_scd2` (`0003`); added `JurisdictionPack ('IN')` + NFR 9.2 ethics guardrail helpers; wired deterministic engines & `/api/services/execute` to SCD2 schedules; upgraded `/api/bitemporal/query` & Historical Law Lookup UI (`systemAt`, presets, cases, schedules); added `.pdf`/`.docx`/`.zip` deliverable generators + download route; wired 9-language persistence (`POST /api/preferences/language`, `PATCH /api/me`); added 23 Vitest tests. | `npm run db:migrate`, `npm test` (`23/23`), `npm run typecheck`, `npm run lint`, `npm run build` all passed; live PostgreSQL verified `12` `rate_schedules_scd2` rows and bitemporal `CGST 74A` / `FCRA` slices. |
