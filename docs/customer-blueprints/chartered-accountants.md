# 3. Chartered Accountants (CAs) — Direct Tax, GST, Audit & Appellate Practice

**Target Users:** Practicing Chartered Accountants, Tax Partners, Audit & Litigation Associates (`PRO_CA`, `FIRM_ADMIN`).  
**UI Design Paradigm:** **Client-Entity (`PAN`/`GSTIN`) Workspace** centered on Notice Triage, Point-in-Time Tax Rules by Tax Year / Financial Year, Data Reconciliation, and Appellate Paperbook Assembly.

---

## Why CA Requirements Differ from Advocates & CSs

CAs anchor every decision to a **Tax Period (`Assessment Year` / `Tax Year` / `Financial Year`)** and **Transaction Date**, rather than just a court filing date. Because Indian direct tax underwent a generational shift with the **Income-tax Act, 2025** (effective **April 1, 2026**, replacing the 1961 Act's 819 sections with 536 sections and introducing **"Tax Year"**) and GST unified demand notices under **Section 74A** (from **FY 2024-25** onwards), CAs routinely fight legacy appeals under old statutes while advising clients under new statutes simultaneously.

---

## Low-Level Service Catalog (Drives UI Screens)

### 3.1 Income-tax Act 1961 ↔ 2025 Dual-Regime Engine & Crosswalk
- **Service Need:** Assessments and appeals for FY 2025–26 and earlier remain governed by the **Income-tax Act, 1961**, whereas Tax Years beginning on or after **April 1, 2026** follow the **Income-tax Act, 2025**.
- **UI & Workflow:**
  - **Tax Year / AY Selector Bar (Persistent Header):** Selecting `AY 2024-25` vs `Tax Year 2026-27` switches the active SCD Type 2 statutory corpus automatically.
  - **Bidirectional Section Crosswalk:** Typing `Sec 132` or `Sec 4` or `Sec 148` instantly links `1961 Act` ↔ `2025 Act` (e.g., Sec 4 → Sec 2, Sec 5 → Sec 3, Sec 6 → Sec 7, Sec 132 → Sec 247, Sec 133 → Sec 252) along with corresponding CBDT Rules & Forms and legacy judicial precedents still applicable by analogy.

### 3.2 Tax Notice & Show-Cause Notice (SCN) Triage Workbench
- **Service Need:** CAs receive high volumes of **GST** (`ASMT-10`, `DRC-01A`, `DRC-01`, `DRC-07`) and **Income Tax** (`Sec 148A(b)`, `Sec 148`, `Sec 143(2)`, `Sec 142(1)`, `Sec 144B` Faceless Assessment, `Sec 270A` penalty) PDFs with strict response deadlines.
- **UI & Workflow (Split-Pane Notice Inspector):**
  - **Left Pane:** Original uploaded Notice PDF with OCR highlights.
  - **Right Pane (Deterministic Rule Checks + Reply Draft):**
    1. **Mandatory DIN Validity Checker:** Verifies presence and format of a computer-generated **Document Identification Number (DIN)** under **CBDT Circular No. 19/2019** and corresponding GST DIN circulars. Flags missing/unregularized DIN as potentially *non est* / void *ab initio* (citing *CIT v. Brandix Mauritius Holdings Ltd.* and ITAT jurisdictional grounds).
    2. **GST Section 73/74 vs Section 74A Router:** Based on Financial Year (`≤ FY 2023-24` → erstwhile Sec 73/74; `≥ FY 2024-25` → unified **Sec 74A**), deterministically validates the **42-month SCN issuance window** (from Annual Return due date), **12-month adjudication order window**, and computes exact **penalty tiers** (10% / ₹10,000 non-fraud with 60-day nil-penalty option vs 100% / 25% / 50% fraud tiers).
    3. **Income Tax Limitation & Sanction Checker:** Validates **Sec 149** limitation periods, **Sec 151** sanctioning authority by elapsed years, and **Sec 148A** procedural preconditions as applicable on the notice issuance date.
    4. **Structured Reply Generator:** Produces **Form `ASMT-11`** (30-day + 15-day extension window), **Form `DRC-06`** (with mandatory **Sec 75(4) Personal Hearing** request), or **Sec 148A(b) / 144B** point-by-point replies backed by verified **ITAT / High Court / Supreme Court** rulings.

### 3.3 Point-in-Time Tax Rate, TDS & Capital Gains Matrix (SCD Type 2)
- **Service Need:** A single audit or transaction review requires verifying the exact TDS rate, threshold, surcharge, or Capital Gains holding period/indexation rule in effect on the **date of credit/payment/transfer**.
- **UI & Workflow:**
  - Input `Date of Transaction / Payment / Transfer` + `Section / Nature of Income / HSN-SAC`.
  - Deterministic SCD Type 2 lookup outputs exact historical TDS rates (`194C`, `194J`, `194I`, `194Q`, `194H`, `206AB`, lower deduction `Sec 197` flags), Capital Gains rules, and GST Rate / Place of Supply / RCM applicability as of that exact date, citing the exact Finance Act or CBIC Notification.

### 3.4 AIS / TIS / Form 26AS / GSTR-2B ↔ Books Reconciliation Workbench
- **Service Need:** Manual Excel VLOOKUPs across AIS JSONs, Form 26AS, GSTR-2B, and client ledgers consume peak audit season.
- **UI & Workflow:**
  - Ingests client trial balance/TDS ledger exports + AIS/26AS/GSTR-2B summaries.
  - Deterministically flags **unmatched ITC (Sec 16(2)(aa) / Rule 36(4))**, **GSTR-1 vs 3B variances**, **26AS credits missing in books** (unrecorded income risk), and **books TDS missing in 26AS** (deductor follow-up list), exporting working papers for notice replies (`ASMT-11` / `DRC-06`).

### 3.5 Tax Audit (`Form 3CA` / `Form 3CB` / `Form 3CD`) Working-Paper Studio
- **Service Need:** Statutory Tax Audit under Section 44AB requires validating **44 clauses of Form 3CD** alongside Section 43B (including MSME Sec 43B(h) payment timelines) and Clause 34 TDS compliance (`Sec 40(a)(ia)` disallowance checks).
- **UI & Workflow:**
  - Interactive **44-Clause Checklist** linking each clause directly to supporting client working papers, Management Representation Letter (MRL) templates, and point-in-time statutory notes.

### 3.6 Direct Tax & GST Appellate Workbench (`CIT(A)` / `ITAT` / `APL-01` / `GSTAT`)
- **Service Need:** Transitioning seamlessly from adverse assessment/adjudication orders (`143(3)`, `147`, `DRC-07`) into appeals with exact pre-deposit math and indexed paperbooks.
- **UI & Workflow:**
  - **Appeal Deadline & Pre-Deposit Calculator:**
    - *Income Tax `Form 35` (`CIT(A)` / `JCIT(A)`):* 30-day filing window, Statement of Facts & Grounds of Appeal builder, contested demand & stay calculator (Sec 220(6)).
    - *Income Tax `Form 36` (`ITAT`):* 60-day window + Cross-Objection (`Form 36A`) tracker.
    - *GST First Appeal (`Form APL-01` u/s 107):* 3-month + 1-month window + mandatory **10% disputed tax pre-deposit** calculator.
    - *GST Appellate Tribunal (`Form APL-05` — `GSTAT`):* Additional **20% pre-deposit** calculator (cumulative statutory caps) & stay verification.
  - **Indexed ITAT / GSTAT Paperbook Compiler:** Automatically compiles Assessment/Adjudication Order, Appellate Order, Notice of Demand, Computation, Balance Sheets, Submissions, and Case-Law Compilations into a single sequentially page-numbered, bookmarked PDF.

### 3.7 Regulatory Feed & CBDT / CBIC / ICAI Circular Radar
- **UI & Workflow:** Entity-tagged alerts mapped to client industry, turnover, and tax regime (showing exact effective date and retrospective vs prospective impact).
