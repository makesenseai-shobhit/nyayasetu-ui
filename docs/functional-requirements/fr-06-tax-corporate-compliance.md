# FR-06: Tax & Corporate Compliance Automation (CA & CS Suite)

**Layer:** Layer 3 (B2B Professional Suite) · **Target Audience:** Chartered Accountants (`PRO_CA`), Company Secretaries (`PRO_CS`), Firm Admins

---

## Functional Specifications

### FR-06.1 Automated Tax Notice (SCN) Analyzer
1. **Ingestion:** User uploads a GST (`DRC-01`, `DRC-01A`, `ASMT-10`, `ADT-01`, `DRC-07`) or Income Tax (`148A`, `148`, `143(2)`, `142(1)`, `144B`, `270A`) notice PDF.
2. **Structured Extraction:** Pulls:
   - Assessment Year / Tax Year / Financial Period (routing automatically between **Income-tax Act, 1961** and **Income-tax Act, 2025** effective April 1, 2026)
   - `DIN` (Document Identification Number)
   - Statutory Section invoked
   - Demand / Penalty breakdown
   - Response Due Date
   - Jurisdictional Officer details
3. **Deterministic Validity Checks & Reply Generation:**
   - Checks statutory limitation under **Sec 73/74 CGST Act** (≤ FY 2023-24), **Sec 74A CGST Act** (≥ FY 2024-25; 42-month SCN / 12-month order windows), or **Sec 149 Income Tax Act** and verifies presence of a valid `DIN` (**CBDT Circular 19/2019** / GST DIN rules).
   - Generates a point-by-point legal reply (`ASMT-11`, `DRC-06` with Sec 75(4) hearing request, `148A(b)`, `Form 35`/`36`, `APL-01`/`APL-05` GSTAT) backed by verified **ITAT / GSTAT / High Court / Supreme Court** precedents. *(See [CA Service Blueprint](../customer-blueprints/chartered-accountants.md).)*

### FR-06.2 Regulatory Change Radar
- Continuously monitors **MCA**, **SEBI**, **RBI**, **CBIC**, **CBDT**, **IBBI**, and **eGazette**.
- Classifies every new circular or notification by:
  - Impacted sector
  - Company type (`Listed` / `Unlisted` / `LLP` / `NBFC`)
  - Turnover threshold
- Generates an executive summary and pushes targeted impact alerts to affected client workspaces.

### FR-06.3 Entity-Level Litigation & Compliance Graph
Link matters, tax notices, and corporate records to canonical corporate identifiers (`CIN`, `LLPIN`, masked `GSTIN`). Enables CAs and CSs to view all **NCLT**, **ITAT**, **High Court**, and **Consumer Commission** cases involving a single corporate entity in one unified timeline.

### FR-06.4 Event-Based Secretarial, SEBI, FEMA & FCRA Workflow Generator
Given a corporate or non-profit event (e.g., *Rights Issue*, *Director Resignation*, *Charge Creation*, *Related Party Transaction*, *Quarterly LODR/SDD Disclosure*, *FEMA Allotment*, or *FCRA Foreign Grant Receipt*), outputs:

- Statutory compliance checklists (MCA V3, SEBI LODR/PIT `SDD`, FEMA `FC-GPR`/`FC-TRS`/`FLA`, and **FCRA 2010/2020** rules including SBI New Delhi Main Branch receipt verification, **20% administrative expense cap**, zero sub-granting guard, and `Form FC-4`)
- Applicable MCA e-Forms (`PAS-3`, `DIR-12`, `CHG-1`, `MGT-14`, `INC-28`)
- Exact filing deadlines
- Pre-drafted Board and Shareholder resolutions *(See [CS Service Blueprint](../customer-blueprints/company-secretaries.md).)*
