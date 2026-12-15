# 11. Phased Implementation Roadmap (Coding Agent Epics)

!!! info "Living Progress & Next-Steps Tracker"
    For the current implemented POC baseline (`M1` complete), epic status matrix, and exact next milestone tickets (`M2`), see **[12. Current Implementation Status & Living Next-Steps Plan](current-status-and-next-steps.md)**.

```mermaid
flowchart LR
    P1["Phase 1 (Months 1-3)\nData Engine & Research Core"]
    P2["Phase 2 (Months 4-6)\nCitizen e-Jagriti Assistant & Live Dockets"]
    P3["Phase 3 (Months 7-9)\nCompliant Ecosystem & Case Rooms"]
    P4["Phase 4 (Months 10-12+)\nJudicial Analytics & Global Expansion"]

    P1 --> P2 --> P3 --> P4
```

---

## Phase 1: Data Engine & Research Core (Months 1–3)

- **Epic 1.1:** Provision [PostgreSQL schema, separated Vector Store, S3 provenance buckets](../architecture/data-model.md), and `JurisdictionPack` (`IN`) config loader.
- **Epic 1.2:** Run [Tier 1 historical ETL](../architecture/ingestion-pipeline.md#tier-1-historical-corpus-bootstrap-batch-etl) (Bare Acts, BNS/BNSS/BSA crosswalks, SC/HC/ITAT/NCLT corpus + OpenNyAI rhetorical tagging).
- **Epic 1.3:** Build Hybrid Search API, Dual Mode (`citizen` vs. `practitioner`) Research Agent, and [Mandatory Verification Critic Gate](../architecture/ai-agents.md#63-mandatory-verification-critic-rules-zero-hallucination-gate) ([FR-01](../functional-requirements/fr-01-knowledge-engine.md)).
- **Epic 1.4:** Launch Public Web Portal (SEO-indexed plain-language statutes & case search) + B2B AI Drafting MVP (Top 10 high-volume legal/tax/secretarial templates — [FR-03](../functional-requirements/fr-03-drafting-studio.md)).
- **Epic 1.5:** Instrument confidence-threshold runtime gating, safe fallback responses, and PII-scrubbed [`intent_gap_events`](../architecture/data-model.md#e-flywheel-telemetry-build-time-governance) telemetry from Day 1.

---

## Phase 2: Citizen `e-Jagriti` Assistant & Live Dockets (Months 4–6)

- **Epic 2.1:** Build deterministic Consumer Triage, Limitation, Pecuniary Jurisdiction, and Statutory Fee Engine ([FR-02.1–FR-02.3](../functional-requirements/fr-02-citizen-ejagriti.md)).
- **Epic 2.2:** Build Multimodal Evidence Vault, OCR pipeline, Pre-Litigation Notice Studio, and `e-Jagriti` Filing Pack Generator ([FR-02.4–FR-02.6](../functional-requirements/fr-02-citizen-ejagriti.md)).
- **Epic 2.3:** Integrate Tier 2 live docket syncing (eCourts, `e-Jagriti`, ITAT, NCLT) + WhatsApp/Email morning cause-list digests ([FR-04](../functional-requirements/fr-04-litigation-docket.md)).
- **Epic 2.4:** Launch CA/CS Tax SCN Analyzer and Tier 3 Regulatory Change Radar (MCA, SEBI, RBI, CBIC, CBDT) ([FR-06](../functional-requirements/fr-06-tax-corporate-compliance.md)).
- **Epic 2.5:** Operationalize the [Intent-Gap → Build-Time Deep Agent Flywheel](../architecture/ai-agents.md#64-continuous-intent-gap-build-time-intelligence-flywheel) (automated PR synthesis for new pipelines/tools/rules + Human Review Gate + Fast CI/CD promotion).

---

## Phase 3: Compliant Professional Ecosystem & Case Rooms (Months 7–9)

- **Epic 3.1:** Launch `JurisdictionEthicsPolicy` enforcement engine + Bar/ICAI/ICSI credential verification workflow ([FR-07.1–FR-07.2](../functional-requirements/fr-07-ethics-discovery-caseroom.md)).
- **Epic 3.2:** Launch Neutral Verified Directory and AI-moderated Public Q&A Authority Hub ([FR-07.3](../functional-requirements/fr-07-ethics-discovery-caseroom.md#fr-073-public-educational-qa-authority-hub)).
- **Epic 3.3:** Launch Citizen-Initiated Case Brief Handoff and Encrypted Shared Case Rooms with direct invoicing and access revocation ([FR-07.4–FR-07.5](../functional-requirements/fr-07-ethics-discovery-caseroom.md#fr-074-citizen-initiated-case-brief-handoff)).

---

## Phase 4: Judicial Analytics & Global Expansion (Months 10–12+)

- **Epic 4.1:** Launch Devil's Advocate Counter-Argument Agent and Compensation/Quantum Benchmarking ([FR-08](../functional-requirements/fr-08-strategy-benchmarking.md)).
- **Epic 4.2:** Package `IN` implementation cleanly behind the `JurisdictionPack` SDK and onboard first international common-law jurisdictions (e.g., Singapore `SG`, UK `UK`, or UAE `AE-DIFC`) ([FR-09](../functional-requirements/fr-09-multi-jurisdiction.md)).
