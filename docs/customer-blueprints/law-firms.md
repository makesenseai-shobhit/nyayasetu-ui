# 1. Law Firms (Multi-Court Litigation & Corporate Practices)

**Target Users:** Managing Partners (`FIRM_ADMIN`), Litigation Partners, Senior/Junior Associates (`PRO_ADVOCATE`), Court Clerks / *Munshis*, Billing & Practice Ops.  
**UI Design Paradigm:** Desktop-first **Multi-Matter Command Center** with strict RBAC isolation, paired with a lightweight **Mobile Clerk Companion** for courtroom ground reality.

---

## Why Law Firm Requirements Differ from Solo Advocates

Law firms manage hundreds to thousands of concurrent matters across **Supreme Court, 25 High Courts, Commercial Courts, NCLT/NCLAT, DRT, and Arbitral Tribunals** with multi-tier teams (Partner → Senior Associate → Junior Associate → Clerk/*Munshi* → External Senior Counsel). The primary risks are **missed statutory forfeitures**, **fragmented clerk-to-desk updates**, **entity conflicts**, and **registry e-filing defects**.

---

## Low-Level Service Catalog (Drives UI Screens)

### 1.1 Matter Intake & Conflict-of-Interest Screening
- **Service Need:** Before accepting a brief, firms must check whether the firm currently represents or has previously represented an adverse party, parent/subsidiary, promoter, or director.
- **UI & Workflow:**
  - Intake screen collects Party Names, `CIN`/`LLPIN`/`PAN`, Opposing Party, Related Group Entities, and Opposing Counsel.
  - Deterministic graph query across historical and active firm matters (via SCD Type 2 party/director relationship history) returns an instant `CLEAR` / `POTENTIAL_CONFLICT` / `BLOCKED` report with audit sign-off by `FIRM_ADMIN`.

### 1.2 Multi-Forum Cause-List & Docket Command Center
- **Service Need:** Raw court cause lists often have truncated party names or mismatched case numbers that must map accurately to internal Client-Matter IDs across multiple benches.
- **UI & Workflow:**
  - **Bulk Portfolio Mapping:** Auto-links 16-digit CNRs, Diary Numbers, HC Writ/Suit numbers, NCLT CP numbers, and DRT OAs to internal Matter IDs.
  - **Morning War-Room Board:** Single grid showing today's matters across all benches, Court Hall, Item/Serial No., Assigned Associate, Assigned Clerk, and Briefing Counsel.
  - **Simultaneous Bench Conflict Alert:** Flags when one advocate is listed in two courtrooms with close serial numbers.
  - **Automated Client Status Digests:** Configurable partner-approved email/WhatsApp client summaries after orders upload.

### 1.3 Court Clerk (*Munshi*) Mobile Companion & Defect Tracker
- **Service Need:** Ground reality in Indian courts (oral adjournments, pass-overs, registry scrutiny defects, physical certified copy applications, process fees) often gets lost in ad-hoc WhatsApp chats between clerks and associates.
- **UI & Workflow:**
  - Ultra-fast mobile screen for clerks (zero typing friction): 1-tap `Adjourned to [Date]`, `Passed Over`, `Matter Called`, `Defects Raised`, `Certified Copy Applied`.
  - **Registry Defect Curing Queue:** Tracks curing deadlines for Supreme Court / High Court / NCLT registry objections so matters don't get dismissed for non-removal of office objections.
  - **Court Fee & Disbursement Ledger:** Logs welfare stamps, court fees, clerkage, notarization, and printing expenses directly against the Matter ID for client reimbursement billing.

### 1.4 e-Filing 3.0 & Appellate Paperbook Compiler
- **Service Need:** High Courts, Supreme Court (AOR e-Filing), and District Courts reject PDFs for missing OCR text layers, wrong page size, un-matched index pagination, or missing bookmarks.
- **UI & Workflow:**
  - **Automated Bundle Assembler:** Accepts mixed `.docx` pleadings and scanned vernacular exhibits; executes async OCR, converts to **A4 searchable PDF**, strips hidden MS Word comments/track-changes/passwords, applies continuous global pagination matching the Index, and embeds **hierarchical PDF Bookmarks** (`1. Index`, `2. Synopsis & List of Dates`, `3. Main Petition`, `4. Vakalatnama`, `5. Affidavit`, `6. Annexures P-1...`).
  - **Deterministic Size Splitter:** Auto-splits oversized annexure volumes into `Part-A`, `Part-B` within portal limits (**≤ 50 MB** e-Filing 3.0 / **≤ 25 MB** Supreme Court & appellate thresholds) while preserving continuous page numbering.

### 1.5 Commercial Courts & Arbitration Strict-Deadline Guardrails
- **Service Need:** Unlike ordinary CPC suits, Commercial Courts Act and Arbitration timelines are non-condonable.
- **UI & Workflow:**
  - **Commercial Suit Pre-Filing Gate:** Deterministic check verifying **Section 12A Pre-Institution Mediation** exhaustion (unless urgent interim relief is pleaded, per *Patil Automation*).
  - **120-Day Written Statement Forfeiture Countdown:** Tracks exact *Date of Service of Summons* → Day 30 baseline warning → Day 90 escalation → **Day 120 absolute forfeiture lock** (per *SCG Contracts*), preventing Order VIII Rule 10 summary judgment exposure.
  - **Arbitration Timelines:** Tracks Section 9 interim filing (90-day arbitral commencement rule), Section 29A **12-month award deadline** (+ 6-month mutual extension clock), and Section 34 setting-aside **3 months + 30 days** strict outer cap.

### 1.6 Senior Counsel Briefing Pack & Evidence Contradiction Engine
- **Service Need:** Briefing Senior Advocates requires dense multi-volume case records condensed into navigable hearing briefs.
- **UI & Workflow:**
  - Generates **Senior Counsel Briefing Note** + **Convenience Compilation** (filtered, bookmarked compilation of only relied-upon pages and marked judgments) + **Chronology (List of Dates)** hyperlinked to exact PDF page numbers.
  - Highlights factual contradictions across pleadings, FIRs, witness depositions, and cross-examination transcripts.

### 1.7 Point-in-Time Legal & Precedent Validity Audit (SCD Type 2)
- **Service Need:** Complex appeals often span 5–15 years; firms must verify both the law at the *date of cause of action/contract/offence* and whether a precedent relied on in the trial court has since been overruled.
- **UI & Workflow:**
  - Side-by-side **Time-Travel Compare View**: Shows statutory text & precedent status (`GOOD_LAW` vs `OVERRULED` / `DISTINGUISHED`) at `Cause of Action Date` vs `Filing Date` vs `Today`.

### 1.8 Firm DMS, Contract Playbooks & GST Billing
- **UI & Workflow:**
  - Matter-scoped versioned Document Management System with associate check-in/out and redline comparisons.
  - Corporate/M&A clause risk scoring against firm-custom negotiation playbooks + tracked-changes `.docx` redlines.
  - Time-entry, milestone/appearance fee tracking, disbursement capture, and **GST-compliant INR invoicing** (SAC 998211/998212, RCM applicability checks).
