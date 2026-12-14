# 4. Company Secretaries (CSs) — Corporate, MCA V3, SEBI, FEMA & FCRA Practice

**Target Users:** Company Secretaries in Employment (Compliance Officers), Practicing Company Secretaries (`PRO_CS`), Secretarial Audit Teams (`FIRM_ADMIN`).  
**UI Design Paradigm:** **Entity-Centric Compliance Matrix (`CIN` / `LLPIN` / `ISIN` / `FCRA Reg No.`)** driven by corporate attributes, board-event workflows, tamper-proof registers, and multi-regulator filing clocks.

---

## Why CS Requirements Differ from Advocates & CAs

Company Secretaries manage **preventive, event-driven, and calendar-driven corporate governance** across **MCA (Companies Act, 2013 & LLP Act, 2008)**, **SEBI (LODR, PIT/SDD, SAST, ICDR)**, **RBI / FEMA**, **MHA (FCRA, 2010 & 2020 Amendments)**, and **NCLT / IBC**. A single corporate action (e.g., *Allotment of Shares to a Foreign Investor* or *Board Meeting Approving Financials*) triggers simultaneous statutory clocks across MCA, SEBI, RBI, and internal registers—governed by the entity's exact thresholds *as of that date*.

---

## Low-Level Service Catalog (Drives UI Screens)

### 4.1 Entity-Specific Compliance Matrix & Point-in-Time Threshold Evaluator
- **Service Need:** Applicability of Companies Act and SEBI provisions depends on exact Paid-up Capital, Turnover, Borrowings, Net Worth, Shareholder Count, and Listing Status as on the relevant balance sheet / event date.
- **UI & Workflow:**
  - Entity Master Profile (`CIN` / `LLPIN`, Entity Type: `Private` / `Public Unlisted` / `Listed` / `Section 8 NGO` / `OPC` / `Small Company` / `LLP`, financial metrics across Fiscal Years stored as SCD Type 2 snapshots).
  - **Deterministic Applicability Engine:** Automatically computes which mandates apply in a selected year:
    - CSR Committee & Spend (**Sec 135**)
    - Internal Auditor (**Sec 138**)
    - Secretarial Audit `Form MR-3` (**Sec 204**)
    - Women Director (**Sec 149(1)**) & Independent Directors
    - Key Managerial Personnel (`KMP` **Sec 203**)
    - Related Party Transaction (`RPT`) Audit Committee / Shareholder thresholds
    - `CARO` / `XBRL` / Small Company exemptions

### 4.2 MCA V3 & LLP Compliance Workspace
- **Service Need:** Managing MCA V3 web forms, DSC associations, STP vs Non-STP ROC scrutiny tracking, and strict Secretarial Standards (`SS-1`, `SS-2`, `SS-3`).
- **UI & Workflow:**
  - **Event-Driven Resolution & e-Form Wizards:** Selecting an event (*Director Appointment/Resignation*, *Rights/Private Placement Issue*, *Charge Creation/Satisfaction*, *AGM*, *Name/Object Change*) generates:
    1. **Board / Committee / General Meeting Pack:** Notice, Agenda, Explanatory Statement (Sec 102), Attendance Sheet, Draft Resolutions, and Minutes compliant with **ICSI Secretarial Standards (`SS-1` & `SS-2`)**.
    2. **MCA V3 Filing Checklist & Deadline Clocks:** Maps exact forms (`SPICe+`, `INC-20A`, `DIR-3 KYC`, `DIR-12`, `PAS-3`, `MGT-14`, `CHG-1`/`CHG-4`/`CHG-9`, `ADT-1`, `AOC-4`, `MGT-7/7A`, `MSME-1`, `DPT-3`, `BEN-2`, `STK-2`, `Form 8`/`Form 11` for LLPs).
    3. **SRN & STP/Non-STP Tracker:** Tracks Service Request Numbers, DSC signatory status, professional certification (PCS), and ROC resubmission/defect windows.

### 4.3 SEBI LODR & Insider Trading (`PIT` / `SDD`) Command Center
- **Service Need:** For listed companies, missing a **30-minute / 12-hour / 24-hour** LODR Reg 30 disclosure or failing to maintain a tamper-proof **Structured Digital Database (SDD)** invites immediate stock exchange penalties and SEBI adjudication.
- **UI & Workflow:**
  - **LODR Countdown Dashboard:**
    - *Periodic Clocks:* **Reg 33** Financial Results (within 48 hours of board meeting / 45 & 60 days from quarter/FY close), **Reg 31** Shareholding Pattern & **Reg 27** Corporate Governance Report (21 days from quarter close), Reconciliation of Share Capital Audit.
    - *Event-Driven Clocks (**Reg 30**):* Real-time countdown timers (30 minutes from Board Meeting outcome, 12 hours for internal events, 24 hours for external events) synced to BSE Listing Centre / NSE NEAPS checklist + mandatory Website IR archival tracker.
  - **Tamper-Proof Structured Digital Database (`SDD` — SEBI PIT Reg 3(5) & 3(6)):**
    - Immutable append-only audit log capturing UPSI sharing events (Sharer/Recipient Name, `PAN`, Organization, Nature of UPSI, Exact Timestamp — zero backdating/deletion allowed).
    - **Trading Window & Pre-Clearance Tracker:** Automated closure alerts prior to quarterly results, Designated Person pre-clearance requests, and **Form C** trade disclosures.
    - **Quarterly PCS SDD Compliance Certificate Generator.**

### 4.4 FCRA Compliance Suite (NGOs, Trusts & Section 8 Companies)
- **Service Need:** Following the **Foreign Contribution (Regulation) Amendment Act, 2020**, MHA compliance carries existential risk (registration suspension/cancellation) for Section 8 companies, trusts, and societies receiving foreign grants.
- **UI & Workflow:**
  - **Designated Bank Account Segregation Monitor:** Tracks receipt of all foreign contributions exclusively into the mandatory **FCRA Account at SBI, New Delhi Main Branch (11, Sansad Marg)** and reconciliation against downstream utilization accounts.
  - **20% Administrative Expense Cap Meter (Live Burn Guard):** Categorizes expenses into *Program* vs *Administrative* (per FCRA Rules) and triggers hard threshold alerts before administrative spend approaches the **20% statutory ceiling** of current-year foreign receipts.
  - **Zero Sub-Granting / Onward Transfer Blocker:** Deterministic payment/compliance check flagging any proposed onward transfer of foreign funds to another NGO or third-party entity (strictly prohibited post-2020 amendment).
  - **Functionary Aadhaar/Passport KYC & `FC-6` Change Tracker:** Tracks office-bearer Aadhaar/OCI/Passport records and timely intimations for governing body, bank account, or address changes.
  - **Annual Return (`Form FC-4`) Packager:** Tracks the **December 31** deadline (9 months from FY end), collects Audited Balance Sheet, Income & Expenditure, Receipt & Payment Account, and CA Certificate checklists, plus `FC-3A/B/C` registration/prior-permission/renewal tracking.

### 4.5 FEMA & RBI Cross-Border Compliance Module
- **Service Need:** Separating commercial foreign capital compliance (RBI/FEMA) from gratuitous non-profit contributions (FCRA) and managing strict reporting timelines on FIRMS / RBI portals.
- **UI & Workflow:**
  - **FDI / ODI / ECB Trackers:** `FC-GPR` (30-day allotment reporting), `FC-TRS` (60-day transfer reporting), **`FLA` Annual Return** (July 15 mandatory deadline for FDI/ODI entities), `Form FC` (ODI), `ECB-2` monthly returns, and RBI Compounding Application checklist.

### 4.6 NCLT / IBC Corporate Litigation & Post-Order Statutory Filing
- **Service Need:** Coordinating corporate petitions (**Sec 230–232** Amalgamations/Mergers, **Sec 241–242** Oppression & Mismanagement, **Sec 252** Restoration of Struck-off Companies, **Sec 66** Capital Reduction, **Sec 7/9/10 IBC** CIRP 180/270/330-day timelines) and downstream ROC filings.
- **UI & Workflow:**
  - Tracks NCLT e-portal filing → physical paperbook submission → registry defect curing → statutory authority notices (**MCA, RD, ROC, Income Tax, RBI/SEBI**) + newspaper advertisement schedules → **Form `INC-28`** post-order filing clock with ROC.
