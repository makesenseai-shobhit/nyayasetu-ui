# 4. Detailed Functional Requirements

This section specifies the nine core functional subsystems (`FR-01` through `FR-09`) spanning Layer 1 data intelligence, Layer 2 B2C citizen self-help, Layer 3 B2B professional workflows, and multi-jurisdiction extensibility.

---

## Functional Requirements Matrix

| ID | Subsystem | Layer | Primary Personas | Key APIs & Epics |
| :--- | :--- | :---: | :--- | :--- |
| **[FR-01](fr-01-knowledge-engine.md)** | Unified Legal & Regulatory Knowledge Engine | Layer 1 | All Personas | `POST /search/hybrid`, `GET /statutes/...`, Epic 1.3 |
| **[FR-02](fr-02-citizen-ejagriti.md)** | B2C Citizen Self-Help & Consumer Litigation (`e-Jagriti`) | Layer 2 | `CITIZEN_USER` | `POST /citizen/consumer/triage`, `generate-ejagriti-pack`, Epics 2.1–2.2 |
| **[FR-03](fr-03-drafting-studio.md)** | AI Legal, Tax & Secretarial Drafting Studio | Layer 3 | `PRO_ADVOCATE`, `PRO_CA`, `PRO_CS`, `FIRM_ADMIN` | `POST /pro/drafts/generate`, Epic 1.4 |
| **[FR-04](fr-04-litigation-docket.md)** | Multi-Forum Litigation, Docket & Limitation Management | Layer 1 / 3 | `CITIZEN_USER`, `PRO_*` | `GET /cases/lookup`, `POST /dockets/subscribe`, Epic 2.3 |
| **[FR-05](fr-05-document-review-redlining.md)** | Document Review, Evidence Chronology & Contract Redlining | Layer 3 | `PRO_ADVOCATE`, `PRO_CS`, `FIRM_ADMIN` | Async OCR & Chronology Pipeline |
| **[FR-06](fr-06-tax-corporate-compliance.md)** | Tax & Corporate Compliance Automation (CA & CS Suite) | Layer 3 | `PRO_CA`, `PRO_CS`, `FIRM_ADMIN` | `POST /pro/tax/analyze-scn`, `GET /pro/regulatory-radar`, Epic 2.4 |
| **[FR-07](fr-07-ethics-discovery-caseroom.md)** | Ethics-Compliant Professional Discovery, Q&A & Shared Case Room | Layer 3 | `CITIZEN_USER`, `PRO_*`, `PLATFORM_VERIFIER` | `GET /directory/professionals`, `POST /case-rooms`, Epics 3.1–3.3 |
| **[FR-08](fr-08-strategy-benchmarking.md)** | Case Strategy, Counter-Argument Agent & Quantum Benchmarking | Layer 3 | `PRO_ADVOCATE`, `PRO_CA` | Epic 4.1 |
| **[FR-09](fr-09-multi-jurisdiction.md)** | Multi-Jurisdiction Expansion Framework | Platform | Architects, Platform Admins | `JurisdictionPack` SDK, Epic 4.2 |
