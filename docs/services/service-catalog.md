# 3. Comprehensive Service Catalog

The platform organizes capabilities across three progressive service layers, unified on a single statutory and judicial knowledge backbone.

---

## 3.1 Layer 1 — Data & Intelligence Services (Launch Wedge)

1. **Universal Legal & Regulatory Search:** Single search bar covering Bare Acts, Amendments, Circulars, Supreme Court, 25 High Courts, District Courts, Consumer Commissions, ITAT, NCLT, NCLAT, CESTAT, SAT, and DRT. *(See [FR-01](../functional-requirements/fr-01-knowledge-engine.md))*
2. **Dual Explanation Mode:** Toggle between **Plain-Language Citizen Mode** (jargon-free explanation, rights summary, regional language output) and **Practitioner Mode** (verbatim ratio decidendi, paragraph-level citations, bench strength, treatment badges).
3. **Statute Crosswalk Engine:** Instant side-by-side mapping of legacy vs. new laws (IPC ↔ BNS, CrPC ↔ BNSS, Indian Evidence Act ↔ BSA, Companies Act 1956 ↔ 2013).
4. **Live Public Case Status Tracker:** Look up any pending matter by CNR (eCourts), Consumer Complaint Number (`e-Jagriti`), or Tribunal Appeal Number, with automated SMS/WhatsApp/Email order alerts. *(See [FR-04](../functional-requirements/fr-04-litigation-docket.md))*
5. **Developer & Enterprise Data API:** Programmatic REST/JSON access to normalized Indian statutes, regulatory alerts, and structured judgment metadata. *(See [Starter REST API Contract](../architecture/api-contract.md))*

---

## 3.2 Layer 2 — B2C Citizen Self-Help & Filing Services

1. **Consumer Litigation Assistant (`e-Jagriti` Ready):** End-to-end guided preparation of District, State, and National Consumer Commission filings (defective goods, deficiency of service, e-commerce fraud, insurance claim rejection, builder delay, medical/banking disputes). *(See [FR-02](../functional-requirements/fr-02-citizen-ejagriti.md))*
2. **Pre-Litigation Notice Studio:** Instant generation of formal legal/grievance notices (consumer demand notice, cheque bounce notice under Section 138 NI Act, security deposit refund notice, unpaid salary notice, RTI applications).
3. **Everyday Calculators & Checklists:** Consumer court fee calculator, limitation deadline calculator, stamp duty estimator (state-wise), TDS/GST basic compliance checker, and personal document checklists (Will, Rent Agreement, Gift Deed).
4. **Multilingual Voice & Chat Triage:** Citizens describe their problem in Hindi, Telugu, Tamil, Marathi, Bengali, Gujarati, Kannada, Malayalam, or English; the AI identifies applicable laws, remedies, cost estimates, and whether DIY filing is viable.

---

## 3.3 Layer 3 — B2B Professional Suite & Compliant Ecosystem

1. **AI Legal, Tax & Secretarial Drafting Studio:** Jurisdiction- and forum-calibrated drafts for Writs, Bail Applications, Written Statements, GST DRC-01 / Income Tax 148A SCN Replies, NCLT Petitions, Board Resolutions, and commercial contracts. *(See [FR-03](../functional-requirements/fr-03-drafting-studio.md))*
2. **Multi-Forum Docket & Cause-List Automation:** Auto-sync active portfolio across eCourts, `e-Jagriti`, ITAT, and NCLT with daily morning digests and automated order OCR/summarization. *(See [FR-04](../functional-requirements/fr-04-litigation-docket.md))*
3. **Evidence Bundle OCR, Chronology & Contradiction Detection:** Upload 500+ page paperbooks/charge sheets to auto-generate court-ready "Synopsis & List of Dates" and flag factual inconsistencies. *(See [FR-05](../functional-requirements/fr-05-document-review-redlining.md))*
4. **CA/CS Regulatory Change Radar:** Real-time ingestion of MCA, SEBI, RBI, CBIC, CBDT, and IBBI circulars mapped to client `CIN`/`LLPIN` profiles. *(See [FR-06](../functional-requirements/fr-06-tax-corporate-compliance.md))*
5. **Compliant Verified Directory & Public Q&A Hub:** Pull-based discovery where professionals establish expertise through educational Q&A and verified factual profiles. *(See [FR-07](../functional-requirements/fr-07-ethics-discovery-caseroom.md))*
6. **Encrypted Citizen ↔ Professional Case Room:** One-click transfer of a citizen's AI-organized evidence vault, timeline, and draft notice to a chosen professional for review, representation, or filing.
