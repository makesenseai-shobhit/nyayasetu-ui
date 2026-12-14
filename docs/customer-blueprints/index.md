# Low-Level Customer Service Blueprints (UI Foundation)

Because each customer segment operates under distinct court/regulatory workflows, team topologies, deadlines, and document standards, **UI design is driven directly by these low-level persona requirements** rather than a one-size-fits-all interface.

---

## Core Architectural Principles Across All 5 Customer Segments

### 1. Shared Bitemporal / SCD Type 2 Foundation
Every customer segment queries **historical truth**—never just "today's law":

- **Laws, Rules, Tax Rates & Thresholds:** Actions done in the past must be evaluated against the law in force at that anchor date (`OFFENCE_DATE`, `FIR_DATE`, `TAX_YEAR`, `TRANSACTION_DATE`, `FILING_DATE`), while handling **retrospective amendments**, **repeals with saving clauses** (e.g., BNSS Sec 531, Income-tax Act 1961 → 2025 transition), and **judicial invalidation**.
- **Court Cases & Precedents:** Every case's procedural stage, interim stays, orders, and whether a cited precedent was `GOOD_LAW` or `OVERRULED` on a given date are preserved via **SCD Type 2 / Bitemporal history tables**.

*(See [Bitemporal & SCD Type 2 Data Warehouse Architecture](../architecture/data-model.md#53-bitemporal-scd-type-2-data-warehouse-modeling-laws-cases).)*

### 2. Build-Time Intelligence vs. Deterministic Runtime Execution
To guarantee regulatory defensibility and auditability:

- **Build-Time Intelligence:** AI assists engineering during build and ingestion phases to synthesize deterministic rule modules, statutory crosswalks, e-Form schemas, portal PDF packagers, and ETL parsers—all version-controlled and unit-tested before deployment.
- **Deterministic Runtime Execution:** Fee math, limitation periods, pecuniary jurisdiction, DIN validity, 20% FCRA expense caps, Commercial Court 120-day forfeiture clocks, and SCD Type 2 point-in-time queries execute **100% deterministically** in code and SQL.
- **Bounded Runtime AI:** Limited strictly to **(1) Intent Classification & Entity/Parameter Extraction** from user text, voice, or uploaded PDFs, and **(2) Grounded Output Generation** rendering deterministic facts and verified citations into readable responses.

*(See [Build-Time Intelligence & Deterministic Runtime](../architecture/ai-agents.md#61-build-time-intelligence-vs-deterministic-runtime).)*

---

## Cross-Segment Service & UI Matrix

| Customer Segment | Primary UI Workspace | Core Statutory & Regulatory Domains | Flagship Deterministic Engines | Primary Outputs / Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| **[1. Law Firms](law-firms.md)** | Multi-user Practice & Litigation Command Center + Clerk Mobile App | SC, 25 HCs, Commercial Courts, NCLT/NCLAT, DRT, Arbitration | Conflict graph screening, 120-day Commercial WS forfeiture clock, Sec 29A arbitration clock, e-Filing 3.0 packager | Indexed & bookmarked e-Filing 3.0 PDFs (≤ 25/50 MB), Senior Counsel Briefing Packs, GST invoices |
| **[2. Individual Advocates](individual-advocates.md)** | Mobile-First "Pocket Peshi" Diary + Bilingual Drafting Desk | District/Sessions, Magistrate, Family, MACT, Consumer, High Court | `BNSS Sec 531` saving-clause resolver, Sec 138 `30-15-30` day clock, State Court Fee & Stamp calculator | Bilingual pleadings/bail/notices, 1-tap WhatsApp client updates, e-Filing ready PDFs |
| **[3. Chartered Accountants (CAs)](chartered-accountants.md)** | Tax Notice Triage, Reconciliation & Appellate Workbench | Income-tax Act 1961 & 2025, CGST/IGST (Sec 73/74 & 74A), Form 3CD, FEMA, Ind AS | 1961↔2025 Tax Year router, CBDT/GST `DIN` validity verifier, AIS/26AS/GSTR-2B diff engine, pre-deposit math | `DRC-06` / `ASMT-11` / `148A(b)` replies, `Form 35`/`36` & `APL-01`/`APL-05`, ITAT Paperbooks |
| **[4. Company Secretaries (CSs)](company-secretaries.md)** | Entity Compliance Matrix, SDD Vault, FCRA & NCLT Console | Companies Act 2013 (MCA V3), SEBI (LODR, PIT/SDD), FEMA, **FCRA 2010/2020**, IBC/NCLT | Point-in-time entity threshold evaluator, Reg 30/33 SEBI timers, FCRA **20% admin cap** & sub-grant guard | MCA e-Form packs, SS-1/SS-2 minutes, SDD certificates, `FC-4` audit pack, `FC-GPR`/`FLA` prep |
| **[5. Common Man / Consumers](common-citizen.md)** | Guided Plain-Language Stepper + Vernacular Voice Intake | CPA 2019 (`e-Jagriti`), NCH 1915, RBI CMS, Bima Bharosa, RERA, RTI, Sec 138 | Sec 69 2-yr limitation, consideration-based forum router (`DCDRC`/`SCDRC`/`NCDRC`), Rules 2020 fee math | 15-day demand notice, `e-Jagriti` ordered PDF bundle (≤ 10 MB/file), portal upload checklist |
