# FR-02: B2C Citizen Self-Help & Consumer Litigation Engine (`e-Jagriti` Ready)

**Layer:** Layer 2 (B2C Self-Help) · **Target Audience:** Common Citizens, Consumers, MSMEs

!!! info "Regulatory Context: `e-Jagriti` Portal & In-Person Filing"
    Effective January 1, 2025, India unified **e-Daakhil**, **Confonet**, **OCMS**, and **CMS** into the **`e-Jagriti`** portal (`e-jagriti.gov.in`) across District, State, and National Consumer Commissions. Under the **Consumer Protection Act, 2019**, consumers are legally permitted to file and argue their own cases in person.

---

## Functional Specifications

### FR-02.1 Interactive Dispute Triage & Eligibility Check
Collect structured intake via conversational UI or voice:

- Dispute category (e-commerce, real estate, insurance, banking, telecom, medical, defective product)
- Opposing party details
- Date of cause of action
- Amount paid (consideration) and compensation sought

**Limitation Engine (Section 69, CPA 2019):**

- Compute elapsed time from the cause of action date:
  - **≤ 2 years:** Mark `ELIGIBLE`.
  - **> 2 years:** Mark `TIME_BARRED_CONDONATION_REQUIRED` and automatically include a **Condonation of Delay Application** template explaining reasonable cause.

### FR-02.2 Pecuniary & Territorial Jurisdiction Router
Route automatically based on the **value of goods/services paid as consideration** (not total compensation claimed, per CPA 2019 rules):

| Consideration Paid | Target Forum | Code |
| :--- | :--- | :--- |
| **≤ INR 50,00,000** | District Consumer Disputes Redressal Commission | `DCDRC` |
| **INR 50,00,000 < Consideration ≤ INR 2,00,00,000** | State Consumer Disputes Redressal Commission | `SCDRC` |
| **> INR 2,00,00,000** | National Consumer Disputes Redressal Commission | `NCDRC` |

Identify the correct District/State bench using the **complainant's residence/workplace PIN code** or the opposite party's location (Section 34(2), CPA 2019).

### FR-02.3 Automated Statutory Court Fee Calculator
Calculate exact filing fees based on the **Consumer Protection (Consumer Disputes Redressal Commissions) Rules, 2020** (stored in `jurisdiction_fee_schedules`):

| Value of Goods or Services Paid as Consideration | Statutory Filing Fee |
| :--- | :--- |
| Up to INR 5 lakh | **INR 0 (Nil)** |
| Above INR 5 lakh up to INR 10 lakh | **INR 200** |
| Above INR 10 lakh up to INR 20 lakh | **INR 400** |
| Above INR 20 lakh up to INR 50 lakh | **INR 1,000** |
| Above INR 50 lakh up to INR 1 crore | **INR 2,000** |
| Above INR 1 crore up to INR 2 crore | **INR 2,500** |
| Above INR 2 crore up to INR 4 crore | **INR 3,000** *(scaling per official fee schedule)* |

### FR-02.4 Pre-Litigation Resolution Ladder
1. **Step 1 — Formal Pre-Litigation Legal / Grievance Notice:** Gives the opposite party **15 days** to cure the defect or issue a refund; downloadable as `.pdf` / `.docx` with instructions for Registered Post AD / Email proof.
2. **Step 2 — National Consumer Helpline (NCH) Guidance:** Provides structured guidance and pre-filled text to lodge an optional grievance with **NCH (1915 / `consumerhelpline.gov.in`)** prior to formal litigation.

### FR-02.5 Multimodal Evidence Vault & Annexure Indexer
- Accept citizen uploads of invoices, warranty cards, WhatsApp/email screenshots, UPI/bank receipts, and delivery logs (`JPG`, `PNG`, `PDF`).
- Run automated OCR + Vision extraction to pull dates, transaction IDs, amounts, and party names.
- Auto-label exhibits (`Annexure A-1`, `Annexure A-2`, ...), compress and merge PDFs to comply with `e-Jagriti` file-size/DPI upload constraints, and generate a chronological **Synopsis & List of Dates**.

### FR-02.6 `e-Jagriti` Filing Packet Generator
Output a complete, filing-ready ZIP/PDF bundle structured in `e-Jagriti` registry upload sequence (see [Common Citizen Service Blueprint](../customer-blueprints/common-citizen.md#54-evidence-vault-portal-compliant-e-jagriti-pdfa-assembler)):

1. Index of Documents
2. Proforma for Filing Consumer Complaint (`CC`)
3. Synopsis & List of Dates
4. Memo of Parties (Complainant & Opposite Parties with addresses/emails/phone numbers)
5. Main Consumer Complaint (Facts, Jurisdiction, Limitation, Grounds of Deficiency / Unfair Trade Practice backed by verified NCDRC/SC precedents, Prayer for Relief) + Sworn Affidavit template *(with notarization instructions)*
6. Paginated & Bookmarked Annexures PDF (`Annexure A-1`, `A-2`, ...)
7. Interlocutory Applications (`IA`), such as Condonation of Delay (when > 2 years)
8. Interactive step-by-step checklist guiding the citizen to log into `e-jagriti.gov.in` via Aadhaar/OTP, upload the generated PDFs, and pay the statutory fee (if applicable).

### FR-02.7 Smart Complexity Escalation (Compliant Handoff)
Automatically flag high-complexity scenarios:

- Claims **> INR 50 lakh**
- Medical negligence
- Multi-party real estate RERA/NCDRC disputes
- Cross-examination requirements
- Receipt of a formal legal Written Statement from opposing counsel

Present a neutral, non-coercive prompt allowing the citizen to browse verified advocates in their jurisdiction and optionally share their structured Case Brief into an [encrypted Case Room](fr-07-ethics-discovery-caseroom.md#fr-074-citizen-initiated-case-brief-handoff).

### FR-02.8 Vernacular Voice & Text Pipeline
Support speech-to-text and translated chat intake across major Indian languages (**Hindi, Telugu, Tamil, Marathi, Bengali, Gujarati, Kannada, Malayalam**, and **English**), while generating court filings in English (or court-permitted regional language) with side-by-side plain-language verification in the citizen's native tongue.

---

## Acceptance Criteria

!!! success "FR-02 Acceptance Criteria"
    - **Deterministic Rules Math:** **100%** deterministic calculation of pecuniary jurisdiction, limitation dates, and statutory fees via rules engine (never delegated to LLM freeform math).
    - **Document Compliance:** Generated `e-Jagriti` PDFs pass PDF/A readability, pagination, and portal upload limits (**≤ 10 MB** per individual uploaded PDF on `e-Jagriti`, with automatic splitting/compression keeping total annexure bundles **≤ 20 MB**).
