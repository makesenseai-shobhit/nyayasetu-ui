# 2. Individual Advocates (Solo Practitioners)

**Target Users:** Independent Advocates practicing in District & Sessions Courts, Magistrate Courts, Family Courts, MACT, Consumer Commissions, and High Courts (`PRO_ADVOCATE`).  
**UI Design Paradigm:** **Mobile-First "Pocket Peshi" Workspace + Fast Bilingual Desktop Drafting**. Software must be zero-bloat—if recording a hearing date takes longer than writing in a physical pocket diary, solo advocates will abandon it.

---

## Why Solo Advocate Requirements Differ from Law Firms

Solo advocates rarely have large clerical teams, corporate conflict matrices, or multi-level partner sign-offs. Their acute pain points are **juggling multiple courtrooms alone in the morning**, **fielding constant "Aaj kya hua?" WhatsApp calls from clients**, **drafting high-volume routine petitions fast (often bilingually)**, and **navigating the IPC/CrPC/IEA ↔ BNS/BNSS/BSA transition without procedural errors**.

---

## Low-Level Service Catalog (Drives UI Screens)

### 2.1 "Pocket Peshi" Mobile Cause-List & Courtroom Radar
- **Service Need:** An advocate arguing in Courtroom 4 cannot check whether their matter in Courtroom 11 is about to be called out.
- **UI & Workflow:**
  - **Morning Auto-Roster:** Syncs today's listed cases via eCourts CNR / HC Case No. at 7:00 AM with Item Number, Court Hall, Judge Name, and Purpose/Stage.
  - **2-Tap Diary Update:** Swipe or tap `Next Date` (calendar picker) + `Stage` (`Arguments`, `Evidence`, `Cross`, `Orders`) in < 5 seconds right outside the courtroom.
  - **1-Tap Client WhatsApp Update:** Sends a pre-formatted, polite client update (*"Matter X listed today in Court Y; next date fixed for DD-MM-YYYY for Evidence"*) eliminating repetitive phone interruptions.

### 2.2 Criminal Transition & Saving-Clause Resolver (`BNSS Sec 531` / `BNS Sec 358`)
- **Service Need:** After July 1, 2024, determining whether IPC/CrPC/IEA or BNS/BNSS/BSA governs a bail application, trial, quashing petition, or appeal is error-prone and actively litigated across High Courts.
- **UI & Workflow:**
  - **3-Field Deterministic Wizard:** Advocate inputs:
    1. Date of Alleged Offence
    2. Date of FIR / Complaint Registration
    3. Current Proceeding Stage (Pending before July 1, 2024 vs Fresh Appeal/Application)
  - **Deterministic Output (SCD Type 2 + Saving Clause Engine):**
    - *Offence < July 1, 2024 AND FIR < July 1, 2024* → **IPC + CrPC** saved under **BNSS Sec 531(2)(a)**.
    - *Offence < July 1, 2024 AND FIR ≥ July 1, 2024* → **IPC** substantive offences (Article 20(1) protection + BNS Sec 358) paired with **BNSS** procedural steps, plus jurisdictional HC divergence notes (e.g., Rajasthan vs other HCs).
    - *Offence ≥ July 1, 2024 AND FIR ≥ July 1, 2024* → **BNS + BNSS + BSA**.
  - **Instant Crosswalk Table:** Side-by-side mapping of old vs new section numbers, punishment changes, bail classification (bailable/cognizable), and precedents under both codes.

### 2.3 High-Volume Routine Pleading & Bilingual Notice Studio
- **Service Need:** Solo advocates survive on fast turnaround for everyday civil, criminal, family, and consumer matters.
- **UI & Workflow:**
  - Structured wizards (English + Hindi/regional language support) for:
    - **Section 138 NI Act (Cheque Bounce):** Auto-validates cheque validity (3 months per RBI), return memo date → **30-day demand notice deadline** → **15-day drawer cure window** → **30-day Magistrate complaint window**; generates Demand Notice + Complaint + Verification Affidavit + List of Documents.
    - **Bail & Anticipatory Bail:** Auto-populates FIR details, custody period, Bnss Sec 480/482/483 (or CrPC 437/438/439) grounds, and verified SC/HC bail precedents (e.g., *Arnesh Kumar* / *Satender Kumar Antil* compliance checklists).
    - **Family & Maintenance:** Section 144 BNSS (erstwhile 125 CrPC) Maintenance, HMA Sec 13/13B Mutual Divorce, Domestic Violence (PWDVA) applications.
    - **Civil & MACT:** Partition, Injunction (Order 39 Rule 1 & 2 CPC), Recovery Suits, Motor Accident Claims (MACT compensation estimator), Execution Petitions.
    - **Consumer Complaints & Replies:** District/State Commission pleadings & Written Statements.

### 2.4 Inline State Court Fee, Stamp Duty & Limitation Calculators
- **Service Need:** Quickly quoting total filing costs to a walk-in client during an initial consultation.
- **UI & Workflow:**
  - Deterministic calculators parameterized by **State** (`Maharashtra`, `Delhi`, `UP`, `Karnataka`, `Telangana`, `Tamil Nadu`, etc.) and **Suit Valuation / Relief Type** (Ad valorem vs Fixed court fee, Stamp Duty on Agreements/Vakalatnamas, Limitation Act 1963 periods).

### 2.5 Simple Fee Milestones & Client Case-Room Handoff
- **Service Need:** Track lump-sum or per-appearance fees without enterprise time-billing complexity, and onboard citizens arriving via the Layer 3 ecosystem.
- **UI & Workflow:**
  - Simple Retainer + Stage-Milestone Fee Tracker (`Filing`, `Framing of Issues`, `Evidence`, `Final Arguments`) with UPI/payment reminders.
  - **Citizen Case-Brief Inbox:** Review citizen-initiated Consultation Requests from Layer 2 (with pre-organized Chronology, Evidence Vault, and Draft Notice), accept into an encrypted Case Room, or answer educational questions in the Public Q&A Hub under strict **BCI Rule 36** compliance.
