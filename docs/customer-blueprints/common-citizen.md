# 5. Common Man, Consumers & MSMEs (B2C Self-Help & Filing)

**Target Users:** Individual Citizens, Consumers, Homebuyers, Tenants, Employees, Bank/Insurance Customers, and Micro/Small Business Owners (`CITIZEN_USER`).  
**UI Design Paradigm:** **Zero-Jargon Guided Stepper + Vernacular Voice/Text Intake**. The citizen never needs to know statute numbers, court names, or PDF pagination standards—the platform asks plain-language questions, runs deterministic rules behind the scenes, and produces portal-ready documents with a visual walkthrough.

---

## Why Common Citizen Requirements Differ from Professionals

Citizens typically face a single high-stress dispute (a defective appliance, rejected health insurance claim, builder delay, unauthorized bank debit, bounced cheque, or withheld security deposit) and cannot afford or do not yet need a full retainer. They get stuck on three barriers: **knowing which forum/ombudsman is right**, **missing fatal limitation deadlines**, and **getting rejected by online portals (like `e-Jagriti`) due to formatting or missing annexures**.

---

## Low-Level Service Catalog (Drives UI Screens)

### 5.1 Vernacular Plain-Language Triage & Multi-Forum Router
- **Service Need:** Citizens describe what happened in everyday language (Hindi, Telugu, Tamil, Marathi, Bengali, Gujarati, Kannada, Malayalam, or English), without knowing whether it belongs to a Consumer Forum, RBI Ombudsman, Insurance Ombudsman, RERA, Cybercrime, or Police/Magistrate.
- **UI & Workflow:**
  - **Voice/Chat Intake Screen:** Captures incident story, opposing party, money paid, and key dates via bounded intent/slot extraction.
  - **Deterministic Forum Recommender:** Routes to the optimal official forum (and explains *why* in plain language):
    - **Consumer Dispute (`e-Jagriti` + NCH `1915`):** Defective goods, e-commerce fraud, deficiency of service, airline/telecom/hospital/education disputes.
    - **Banking / UPI / NBFC Fraud or Deficiency (`RBI Integrated Ombudsman — CMS`):** Escalates free of cost if the bank fails to resolve or rejects within **30 days**.
    - **Insurance Claim Rejection / Delay (`Bima Bharosa / Insurance Ombudsman`):** Guides initial insurer grievance filing + **30-day** escalation clock.
    - **Builder Delay / Possession Dispute (`State RERA` vs `e-Jagriti`):** Compares RERA refund/interest remedy vs Consumer Commission compensation options.
    - **Government Information (`RTI Online`):** Generates ₹10 RTI application with **30-day** (or **48-hour** life & liberty) response tracking.
    - **Bounced Cheque (`Section 138 NI Act`):** Triggers strict **30-15-30 day** urgent deadline shield.

### 5.2 Consumer Litigation (`e-Jagriti`) Deterministic Eligibility & Fee Calculator
- **Service Need:** Under CPA 2019, consumers routinely calculate the wrong court tier (using compensation claimed instead of actual price/consideration paid) or miscalculate fees/limitation.
- **UI & Workflow (Instant Visual Result Card):**
  1. **2-Year Limitation Check (Sec 69, CPA 2019):** Computes days remaining from the *Cause of Action Date*; if expired (> 2 years), automatically switches on the **Condonation of Delay Application (IA)** workflow.
  2. **Pecuniary & Territorial Bench Card:** Routes strictly by **Consideration Paid**:
     - `≤ ₹50 Lakh` → **District Commission (`DCDRC`)**
     - `> ₹50 Lakh to ₹2 Crore` → **State Commission (`SCDRC`)**
     - `> ₹2 Crore` → **National Commission (`NCDRC`)**
     Uses complainant's residence/workplace PIN code (Sec 34(2)) to identify the exact District/State Commission.
  3. **Statutory Fee Card (2020 Rules):** Shows exact fee (**₹0** up to ₹5L, ₹200 up to ₹10L, ₹400 up to ₹20L, ₹1,000 up to ₹50L, ₹2,000 up to ₹1Cr, ₹2,500 up to ₹2Cr, ₹3,000 up to ₹4Cr).

### 5.3 Pre-Litigation Notice & National Consumer Helpline (NCH) Ladder
- **Service Need:** Most consumer disputes settle once a formal, statute-backed legal notice reaches the company's Grievance Officer, and proof of prior notice strengthens the formal complaint.
- **UI & Workflow:**
  - **Step 1 — 15-Day Demand Notice Generator:** Outputs ready-to-send `.pdf`/`.docx` notice + instructions on sending via **Registered Post AD** and official Grievance Email, with a **Proof-of-Delivery Upload** slot.
  - **Step 2 — NCH `1915` (`consumerhelpline.gov.in`) Helper:** Provides copy-paste grievance summary to log an NCH docket before escalating to `e-Jagriti`.

### 5.4 Evidence Vault & Portal-Compliant `e-Jagriti` PDF/A Assembler
- **Service Need:** `e-Jagriti` registry officers routinely revert citizen filings for illegible images, missing indices, oversized PDFs (> 10 MB per file), or missing notarized affidavits.
- **UI & Workflow:**
  - **Drag-and-Drop Evidence Organizer:** Upload phone photos of bills, warranty cards, UPI/bank receipts, chats, and delivery screenshots.
  - **Auto-OCR, PII Masking & Annexure Tagging:** Extracts dates/amounts into a visual timeline, masks sensitive Aadhaar/card digits where unneeded, and stamps labels (`Annexure A-1`, `A-2`, ...).
  - **Exact `e-Jagriti` Upload Sequence Pack:** Outputs compressed, legible PDFs strictly **≤ 10 MB per file** (aligned with `e-Jagriti` portal upload limits) in the exact registry order:
    1. `Index` (with synchronized page numbers)
    2. `Proforma for Filing CC` (pre-filled data sheet)
    3. `Synopsis with List of Dates & Events`
    4. `Memo of Parties` (Complainant + Opposite Party addresses/emails/phones)
    5. `Consumer Complaint (Main Body) + Sworn Affidavit Template` *(with clear prompt to print, sign, and **notarize** the affidavit before upload)*
    6. `Marked Annexures PDF` (`A-1`, `A-2`, ...)
    7. `Interlocutory Applications (IA)` *(e.g., Condonation of Delay if applicable)*
  - **Guided Portal Submission Walkthrough:** Visual step-by-step screen mirroring `e-jagriti.gov.in` Aadhaar/OTP login, document slot mapping, and fee payment.

### 5.5 Everyday Dispute & Deadline Calculators (Non-Consumer Kits)
- **Cheque Bounce (`Sec 138 NI Act`) Deadline Shield:** Calculates the 3-month cheque validity, **30-day** notice deadline from bank Return Memo, **15-day** wait period, and **30-day** Magistrate complaint deadline—generating the statutory Demand Notice immediately.
- **Everyday Templates & Checklists:** Security deposit refund notice, unpaid salary/PF demand notice, ₹10 RTI application generator, Will / Rent Agreement / Gift Deed document checklists, and State Stamp Duty estimator.
- **Live Public Case Status Tracker:** Look up an existing case via eCourts CNR or `e-Jagriti` Complaint Number and read AI plain-language translations of court orders (no legal jargon).

### 5.6 Smart Complexity Escalation & Citizen-Controlled Case Room Handoff
- **Service Need:** Knowing when DIY is risky and connecting safely with a verified professional without spam calls or unsolicited pitches.
- **UI & Workflow:**
  - Automatically flags high-risk matters (**consideration > ₹50 lakh**, medical negligence, multi-party RERA/NCDRC, cross-examination needed, or receipt of an opposing counsel's formal Written Statement).
  - Citizen browses the **Neutral Verified Directory** (BCI/ICAI/ICSI compliant—zero paid ads or fake star ratings) and **initiates** a Consultation Request with granular scope control over which Evidence Vault documents to share in an encrypted **Case Room** (with instant 1-click revoke).
