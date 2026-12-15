export const BRAND_CONFIG = {
  name: "NyayaSetu",
  tagline: "Legal, Tax & Compliance Intelligence — Simple for Citizens, Built for Professionals",
  subTagline:
    "Understand your rights in plain language, prepare accurate filings and notice replies, and stay ahead of every deadline.",
  dataResidencyRegion: "India (Mumbai Region)",
  dpdpConsentVersion: "2026.1",
  credits: {
    signupWelcomeCredits: 100,
    referralLoginBonusCredits: 50,
    invitedServiceLoginBonus: 25,
  },
  flywheel: {
    intentConfidenceThreshold: 0.7,
  },
} as const;

export type PersonaCode = "LAW_FIRM" | "SOLO_ADVOCATE" | "CA" | "CS" | "CITIZEN";

export interface PersonaDetail {
  slug: string;
  label: string;
  shortLabel: string;
  audience: string;
  homepageHeadline: string;
  homepageSummary: string;
  homepageHighlights: string[];
  drilldownIntro: string;
  underTheHoodModules: Array<{
    title: string;
    detail: string;
    statutesOrPortals: string[];
  }>;
  freeTools: string[];
  paidService: { code: string; title: string; credits: number; includes: string[] };
}

export const PERSONA_META: Record<PersonaCode, PersonaDetail> = {
  CITIZEN: {
    slug: "citizen",
    label: "Common Man & Consumers",
    shortLabel: "Common Citizen",
    audience: "Consumers, Families & Small Businesses",
    homepageHeadline: "Stand up for your consumer rights without getting lost in legal jargon",
    homepageSummary:
      "Bought a defective product, had an insurance claim rejected, or faced a builder or bank delay? We check if your case qualifies, tell you the exact filing fee, draft your notice, and organize your proofs into a ready-to-upload complaint.",
    homepageHighlights: [
      "Check your time limit & right consumer forum in seconds",
      "Create a formal 15-day warning notice before going to court",
      "Organize bills, receipts & chats into an upload-ready packet",
    ],
    drilldownIntro:
      "Designed for individuals and MSMEs representing themselves under the Consumer Protection Act, 2019 as well as everyday disputes like bounced cheques, banking grievances, insurance rejections, RERA delays, and RTI requests.",
    underTheHoodModules: [
      {
        title: "Consumer Forum Eligibility, Jurisdiction & Fee Engine",
        detail:
          "Computes the 2-year limitation window (Section 69, CPA 2019), routes strictly by value paid as consideration to District (DCDRC up to Rs 50L), State (SCDRC Rs 50L–2Cr), or National (NCDRC above Rs 2Cr) based on PIN code, and applies Consumer Protection Rules, 2020 fees (Rs 0 up to Rs 5L).",
        statutesOrPortals: ["Consumer Protection Act, 2019", "Consumer Protection Rules, 2020", "e-Jagriti"],
      },
      {
        title: "Pre-Litigation Notice & National Helpline Ladder",
        detail:
          "Generates a 15-day formal demand notice with Registered Post AD / email proof guidance and prepares a structured summary for the National Consumer Helpline (1915) before formal filing.",
        statutesOrPortals: ["NCH 1915", "Registered Post / Email Proof"],
      },
      {
        title: "Portal-Ready e-Jagriti Filing Packet Assembler",
        detail:
          "Orders and validates documents to match e-Jagriti portal rules: Index, Proforma for Filing CC, Synopsis & List of Dates, Memo of Parties, Complaint + Notarized Affidavit template, and Exhibit Annexures (strictly under 10 MB per uploaded PDF).",
        statutesOrPortals: ["e-jagriti.gov.in", "Aadhaar eSign / OTP Upload Guide"],
      },
      {
        title: "Everyday Dispute & Ombudsman Routers",
        detail:
          "Covers Section 138 NI Act cheque bounce (strict 30-15-30 day timeline), RBI Integrated Ombudsman (30-day bank escalation), Bima Bharosa Insurance Ombudsman, State RERA, and Rs 10 RTI applications.",
        statutesOrPortals: ["Sec 138 NI Act", "RBI CMS", "Bima Bharosa", "RTI Online"],
      },
    ],
    freeTools: [
      "Consumer Forum & Fee Calculator",
      "2-Year Time Limit Eligibility Check",
      "Cheque Bounce Deadline Tracker",
    ],
    paidService: {
      code: "CITIZEN_EJAGRITI_PACKET",
      title: "Complete Consumer Filing & Demand Notice Pack",
      credits: 25,
      includes: [
        "15-day Pre-Litigation Demand Notice",
        "NCH 1915 Grievance Summary",
        "Ordered e-Jagriti Checklist (Index, Proforma CC, Synopsis, Memo of Parties, Complaint & Affidavit Guide)",
      ],
    },
  },
  SOLO_ADVOCATE: {
    slug: "advocate",
    label: "Individual Advocates",
    shortLabel: "Individual Advocate",
    audience: "District, Sessions & High Court Practitioners",
    homepageHeadline: "Keep track of every courtroom hearing and draft routine cases twice as fast",
    homepageSummary:
      "Stop juggling paper diaries and fielding endless client status calls. Manage morning court lists from your phone, check whether older or newer criminal laws apply to a case, and generate bilingual notices and petitions in minutes.",
    homepageHighlights: [
      "Quick mobile hearing updates & 1-tap client status messages",
      "Clear old-vs-new criminal law check based on offence & FIR dates",
      "Fast templates for bail, cheque bounce, family & civil matters",
    ],
    drilldownIntro:
      "Built for independent practitioners across District & Sessions Courts, Magistrate Courts, Family Courts, MACT, Consumer Commissions, and High Courts—eliminating enterprise bloat in favor of speed and accuracy.",
    underTheHoodModules: [
      {
        title: "Pocket Peshi Daily Cause-List & Client Update Companion",
        detail:
          "Syncs daily court cause lists via CNR and case numbers, lets you log next hearing dates and stages in seconds outside courtrooms, and prepares concise client status updates.",
        statutesOrPortals: ["eCourts CNR", "High Court Cause Lists"],
      },
      {
        title: "Criminal Law Transition & Saving-Clause Resolver",
        detail:
          "Evaluates Offence Date, FIR Registration Date, and Proceeding Stage against July 1, 2024 rules under BNSS Section 531, BNS Section 358, and Article 20(1)—resolving IPC/CrPC/IEA vs BNS/BNSS/BSA applicability with side-by-side section crosswalks.",
        statutesOrPortals: ["BNSS Sec 531", "BNS Sec 358", "IPC/CrPC/IEA Crosswalk"],
      },
      {
        title: "Routine Pleading & Bilingual Notice Studio",
        detail:
          "Structured drafts for Section 138 NI Act (with strict 30-day notice / 15-day cure / 30-day filing calendar), Bail & Anticipatory Bail (BNSS Sec 480/482/483), Maintenance (Sec 144 BNSS), MACT claims, and Civil Injunctions.",
        statutesOrPortals: ["Sec 138 NI Act", "BNSS Bail", "CPC / State Court Fees"],
      },
    ],
    freeTools: [
      "Old vs. New Criminal Law Resolver",
      "Cheque Bounce 30-15-30 Deadline Shield",
      "State Court Fee & Limitation Check",
    ],
    paidService: {
      code: "ADVOCATE_PLEADING_PACK",
      title: "Bilingual Routine Pleading & Legal Notice Pack",
      credits: 15,
      includes: [
        "Applicable Code & Saving-Clause Header",
        "Structured Memo of Parties & Cause-of-Action Draft",
        "Verification & Affidavit Templates (Bilingual Ready)",
      ],
    },
  },
  LAW_FIRM: {
    slug: "law-firm",
    label: "Law Firms",
    shortLabel: "Law Firms",
    audience: "Litigation Teams, Partners, Associates & Court Clerks",
    homepageHeadline: "Coordinate teams across courts without missed deadlines or filing rejections",
    homepageSummary:
      "Connect partners, associates, and court clerks in one shared workspace. Screen new clients for conflicts, track strict non-extendable court deadlines, and assemble clean, properly indexed court bundles that registries accept the first time.",
    homepageHighlights: [
      "Screen clients & group companies for conflicts before intake",
      "Bridge ground-level court clerk updates straight to matter files",
      "Compile searchable, bookmarked PDFs that pass registry scrutiny",
    ],
    drilldownIntro:
      "Engineered for multi-partner litigation and corporate practices operating across the Supreme Court, 25 High Courts, Commercial Courts, NCLT/NCLAT, DRT, and Arbitral Tribunals.",
    underTheHoodModules: [
      {
        title: "Party, Director & Entity Conflict Screening",
        detail:
          "Screens incoming parties, parent/subsidiary groups, CIN/LLPIN/PAN identifiers, and opposing counsel against active and historical firm matters before onboarding.",
        statutesOrPortals: ["Internal Matter Graph", "MCA CIN/LLPIN Links"],
      },
      {
        title: "Commercial Courts & Arbitration Deadline Guardrails",
        detail:
          "Verifies mandatory Section 12A pre-institution mediation (per Patil Automation), tracks the non-condonable 30/120-day Written Statement forfeiture clock (per SCG Contracts), and monitors Arbitration Act Sec 29A (12-month) & Sec 34 timelines.",
        statutesOrPortals: ["Commercial Courts Act, 2015", "Order VIII Rule 1 CPC", "Arbitration Act"],
      },
      {
        title: "Court Clerk (Munshi) Mobile Updates & e-Filing 3.0 Compiler",
        detail:
          "Captures courtroom adjournments, pass-overs, and registry objections from clerks; compiles A4 OCR PDFs with synchronized index pagination, hierarchical bookmarks, metadata stripping, and 25 MB / 50 MB volume splits.",
        statutesOrPortals: ["e-Filing 3.0", "Supreme Court AOR", "High Court Practice Rules"],
      },
      {
        title: "Point-in-Time Precedent & Senior Counsel Briefing Packs",
        detail:
          "Audits whether cited judgments remain good law from filing date to today, and builds Convenience Compilations and List of Dates linked to exact page numbers.",
        statutesOrPortals: ["SC / HC / NCLT / DRT Corpus"],
      },
    ],
    freeTools: [
      "Commercial Suit 120-Day Deadline Tracker",
      "Pre-Institution Mediation Gate Check",
      "Historical Law & Precedent Lookup",
    ],
    paidService: {
      code: "LAWFIRM_EFILING3_COMPILER",
      title: "e-Filing 3.0 Bundle Spec, Bookmark & Conflict Pack",
      credits: 30,
      includes: [
        "Index-Synchronized Bookmark Tree & Volume Split Spec (25/50 MB)",
        "Commercial Court Sec 12A & 120-Day Audit Sheet",
        "Metadata Scrubbing & Registry Defect Checklist",
      ],
    },
  },
  CA: {
    slug: "ca",
    label: "Chartered Accountants",
    shortLabel: "Chartered Accountants",
    audience: "Taxation, Audit, GST & Appellate Practitioners",
    homepageHeadline: "Respond to GST and Income Tax notices accurately across old and new tax laws",
    homepageSummary:
      "Save hours during tax audits and notice deadlines. Check whether a department notice is even legally valid, automatically apply the right tax rules for past or current financial years, and build structured, precedent-backed replies.",
    homepageHighlights: [
      "Switch smoothly between legacy and new Income Tax & GST regimes",
      "Spot missing or invalid notice identification numbers (DIN) immediately",
      "Calculate appeal pre-deposits and build structured reply drafts",
    ],
    drilldownIntro:
      "Purpose-built for CA practices handling GST scrutiny/adjudication, Income Tax reassessment & faceless proceedings, Section 44AB tax audits, and CIT(A) / ITAT / GSTAT appeals.",
    underTheHoodModules: [
      {
        title: "Income-tax Act 1961 <-> 2025 Dual-Regime Router & Crosswalk",
        detail:
          "Automatically applies the Income-tax Act, 1961 (819 sections) for FY 2025-26 and prior assessment years, and the Income-tax Act, 2025 (536 sections, Tax Year framework) from April 1, 2026 onwards with exact section crosswalks.",
        statutesOrPortals: ["Income-tax Act, 1961", "Income-tax Act, 2025", "CBDT Rules"],
      },
      {
        title: "Notice Validity, DIN & CGST Section 74A Triage",
        detail:
          "Checks mandatory DIN compliance under CBDT Circular 19/2019 (flagging void ab initio notices per Brandix), routes GST periods across legacy Sec 73/74 (<= FY 2023-24) vs unified Sec 74A (>= FY 2024-25; 42-month SCN / 12-month order windows), and checks IT Sec 148A/149 deadlines.",
        statutesOrPortals: ["CBDT Circular 19/2019", "CGST Sec 73/74 & 74A", "Sec 144B / 148A"],
      },
      {
        title: "Reconciliation, Tax Audit (Form 3CD) & Appellate Paperbooks",
        detail:
          "Assists AIS/26AS/GSTR-2B reconciliation, 44-clause Form 3CD checks, Form 35 / Form 36 ITAT & APL-01 (10%) / GSTAT APL-05 (20%) pre-deposit math, and indexed ITAT paperbook compilation.",
        statutesOrPortals: ["Form 3CD", "Form 35 / Form 36 (ITAT)", "APL-01 / APL-05 (GSTAT)"],
      },
    ],
    freeTools: [
      "Old vs. New Tax Regime & Year Router",
      "Mandatory DIN Validity Checker",
      "GST Demand & Appeal Pre-Deposit Calculator",
    ],
    paidService: {
      code: "CA_SCN_REPLY_PACK",
      title: "Tax Notice Reply (DRC-06 / 148A) & Appeal Pre-Deposit Pack",
      credits: 20,
      includes: [
        "Preliminary DIN & Limitation Objection Grounds",
        "Transaction Reconciliation & Sec 75(4) Hearing Request",
        "CIT(A) / ITAT / GSTAT Pre-Deposit & Paperbook Outline",
      ],
    },
  },
  CS: {
    slug: "cs",
    label: "Company Secretaries",
    shortLabel: "Company Secretaries",
    audience: "Corporate Governance, SEBI, FEMA, FCRA & NCLT Teams",
    homepageHeadline: "Stay compliant across company law, stock-exchange rules, and FCRA limits",
    homepageSummary:
      "Manage board resolutions, annual filings, insider-trading disclosures, and NGO foreign-grant restrictions from one compliance calendar. Catch threshold breaches—like the 20% FCRA administrative expense limit—before they turn into penalties.",
    homepageHighlights: [
      "Check which company law mandates apply at any entity size",
      "Monitor FCRA 20% spending limits, bank rules & transfer bans",
      "Stay on top of MCA, SEBI disclosure clocks & insider-trading logs",
    ],
    drilldownIntro:
      "Designed for Practicing Company Secretaries (PCS) and in-house Compliance Officers managing Companies Act, 2013 (MCA V3), SEBI (LODR & PIT), FEMA/RBI, FCRA, and NCLT/IBC mandates.",
    underTheHoodModules: [
      {
        title: "FCRA 2010 & 2020 Amendment Guardrails (NGOs / Sec 8)",
        detail:
          "Enforces the post-2020 20% administrative expense cap, mandatory SBI New Delhi Main Branch primary receipt account tracking, complete prohibition on sub-granting/onward transfers, office-bearer KYC, and Dec 31 Form FC-4 packaging.",
        statutesOrPortals: ["FCRA 2010 & 2020 Rules", "Form FC-4 / FC-6", "MHA FCRA Portal"],
      },
      {
        title: "MCA V3, Secretarial Standards & Threshold Matrix",
        detail:
          "Evaluates point-in-time applicability of CSR (Sec 135), Internal Audit (Sec 138), Secretarial Audit MR-3 (Sec 204), Women Director, and KMP; drafts SS-1/SS-2 board & general meeting minutes and maps MCA V3 forms (PAS-3, DIR-12, CHG-1, MGT-14, AOC-4, MGT-7, INC-28).",
        statutesOrPortals: ["Companies Act, 2013", "MCA V3 Portal", "ICSI SS-1 / SS-2"],
      },
      {
        title: "SEBI LODR, Insider Trading (SDD), FEMA & NCLT Trackers",
        detail:
          "Tracks Reg 30 (30-min/12-hr/24-hr) and Reg 33/31/27 disclosure clocks, tamper-proof PIT Structured Digital Database (SDD) logs & PCS quarterly certificates, FEMA FC-GPR/FC-TRS/July 15 FLA returns, and NCLT petitions.",
        statutesOrPortals: ["SEBI LODR & PIT (SDD)", "RBI FIRMS / FLA", "NCLT e-Portal"],
      },
    ],
    freeTools: [
      "FCRA 20% Expense Cap & Transfer Check",
      "Company Size & Audit Mandate Checker",
      "Historical Regulation Lookup",
    ],
    paidService: {
      code: "CS_SEBI_FC4_PACK",
      title: "FC-4 Annual Compliance, SEBI SDD & Board Pack",
      credits: 20,
      includes: [
        "Form FC-4 & SBI Account Segregation Checklist",
        "SEBI PIT SDD Quarterly Certification Outline",
        "SS-1 / SS-2 Board & Shareholder Resolution Checklist",
      ],
    },
  },
};

export function getPersonaBySlug(slug: string): { code: PersonaCode; detail: PersonaDetail } | null {
  for (const code of Object.keys(PERSONA_META) as PersonaCode[]) {
    if (PERSONA_META[code].slug === slug) {
      return { code, detail: PERSONA_META[code] };
    }
  }
  return null;
}

export const PAID_PACK_SERVICE_CODES = new Set<string>(
  (Object.keys(PERSONA_META) as PersonaCode[]).map((code) => PERSONA_META[code].paidService.code)
);

export function isPaidPackService(serviceCode: string): boolean {
  return PAID_PACK_SERVICE_CODES.has(serviceCode);
}

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "te", label: "తెలుగు (Telugu)" },
  { code: "ta", label: "தமிழ் (Tamil)" },
  { code: "mr", label: "मराठी (Marathi)" },
  { code: "bn", label: "বাংলা (Bengali)" },
  { code: "gu", label: "ગુજરાતી (Gujarati)" },
  { code: "kn", label: "ಕನ್ನಡ (Kannada)" },
  { code: "ml", label: "മലയാളം (Malayalam)" },
] as const;
