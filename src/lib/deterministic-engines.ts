import type { PersonaCode } from "@/config/brand";
import { BRAND_CONFIG } from "@/config/brand";
import {
  DEFAULT_IN_RATE_SCHEDULES,
  type DeterministicScheduleBundle,
} from "@/config/jurisdiction-pack";

export interface DeterministicResult {
  deterministicOutput: Record<string, unknown>;
  groundedSummary: string;
  sourceRefs: string[];
}

function addDays(isoDate: string, days: number): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

function addYears(isoDate: string, years: number): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  dt.setUTCFullYear(dt.getUTCFullYear() + years);
  return dt.toISOString().slice(0, 10);
}

function daysBetween(startIso: string, endIso: string): number {
  const a = new Date(`${startIso}T00:00:00Z`).getTime();
  const b = new Date(`${endIso}T00:00:00Z`).getTime();
  return Math.floor((b - a) / (1000 * 60 * 60 * 24));
}

export function runCitizenEjagriti(
  input: {
    causeOfActionDate: string;
    considerationInr: number;
    pincode: string;
    category: string;
    includeFilingPack?: boolean;
    referenceDate?: string;
  },
  schedules: DeterministicScheduleBundle = DEFAULT_IN_RATE_SCHEDULES
): DeterministicResult {
  const today = input.referenceDate || new Date().toISOString().slice(0, 10);
  const deadline = addYears(input.causeOfActionDate, schedules.cpa.limitationYears);
  const daysRemaining = daysBetween(today, deadline);
  const limitationStatus = daysRemaining >= 0 ? "ELIGIBLE" : "TIME_BARRED_CONDONATION_REQUIRED";

  let forum: "DCDRC" | "SCDRC" | "NCDRC" = "DCDRC";
  let forumLabel = "District Consumer Commission (DCDRC)";
  if (input.considerationInr > schedules.cpa.scdrMaxInr) {
    forum = "NCDRC";
    forumLabel = "National Consumer Commission (NCDRC)";
  } else if (input.considerationInr > schedules.cpa.dcdrcMaxInr) {
    forum = "SCDRC";
    forumLabel = "State Consumer Commission (SCDRC)";
  }

  let statutoryFeeInr = 0;
  for (const slab of schedules.cpa.feeSlabs) {
    if (slab.maxInr === null || input.considerationInr <= slab.maxInr) {
      statutoryFeeInr = slab.feeInr;
      break;
    }
  }

  const complexityFlag =
    input.considerationInr > schedules.cpa.dcdrcMaxInr || input.category === "MEDICAL_NEGLIGENCE"
      ? "Recommend consulting a verified Advocate"
      : "Suitable for self-filing";

  const output: Record<string, unknown> = {
    "Filing Eligibility":
      limitationStatus === "ELIGIBLE"
        ? `Within ${schedules.cpa.limitationYears}-year limit`
        : "Delay condonation application needed",
    "Last Date to File": deadline,
    "Days Remaining": daysRemaining,
    "Recommended Forum": forumLabel,
    "Official Filing Fee": `Rs ${statutoryFeeInr.toLocaleString("en-IN")}`,
    "Jurisdiction Basis": `PIN ${input.pincode} & amount paid Rs ${input.considerationInr.toLocaleString("en-IN")}`,
    Guidance: complexityFlag,
  };

  if (input.includeFilingPack) {
    output["e-Jagriti Document Order"] = [
      "1. Index (matching page numbers)",
      "2. Proforma for Filing Consumer Complaint",
      "3. Synopsis & Timeline of Events",
      "4. Memo of Parties (Addresses & Contacts)",
      "5. Main Complaint + Sworn Notarized Affidavit",
      "6. Numbered Evidence Annexures (keep each PDF under 10 MB)",
      ...(limitationStatus !== "ELIGIBLE" ? ["7. Condonation of Delay Request"] : []),
    ];
    output["Recommended Pre-Filing Steps"] = [
      "Send the generated 15-day notice by Registered Post AD and Email",
      "Optionally lodge a grievance on National Consumer Helpline (1915)",
    ];
  }

  return {
    deterministicOutput: output,
    groundedSummary: `Based on Rs ${input.considerationInr.toLocaleString("en-IN")} paid, your complaint belongs in the ${forumLabel} (${forum}) with a filing fee of Rs ${statutoryFeeInr}. Your ${schedules.cpa.limitationYears}-year filing deadline is ${deadline}.`,
    sourceRefs: [
      "Consumer Protection Act, 2019 (Sec 34 & 69)",
      "Consumer Protection Rules, 2020 (Fee Schedule)",
      "e-Jagriti Portal Guidelines",
      ...schedules.scheduleSourceRefs.filter((r) => r.includes("CPA") || r.includes("DEFAULT")),
    ],
  };
}

export function runAdvocateBnssResolver(
  input: {
    offenceDate: string;
    firDate: string;
    chequeDishonourMemoDate?: string;
    includeDraftPack?: boolean;
  },
  schedules: DeterministicScheduleBundle = DEFAULT_IN_RATE_SCHEDULES
): DeterministicResult {
  const cutoff = schedules.criminal.cutoffDate;
  const offencePreCutoff = input.offenceDate < cutoff;
  const firPreCutoff = input.firDate < cutoff;

  const substantiveCode = offencePreCutoff
    ? "IPC 1860 (saved under Art. 20(1) & BNS Sec 358)"
    : "BNS 2023";
  const proceduralCode = firPreCutoff
    ? "CrPC 1973 (saved under BNSS Sec 531(2)(a))"
    : "BNSS 2023 (check jurisdictional HC notes if offence was pre-July 2024)";

  const output: Record<string, unknown> = {
    "Substantive Penal Law": substantiveCode,
    "Criminal Procedure Code": proceduralCode,
    "Evidence Law": firPreCutoff
      ? "Indian Evidence Act, 1872"
      : "Bharatiya Sakshya Adhiniyam, 2023",
  };

  if (input.chequeDishonourMemoDate) {
    const noticeDays = schedules.criminal.ni138DemandNoticeDays;
    const cureDays = schedules.criminal.ni138DrawerCureDays;
    const filingDays = schedules.criminal.ni138ComplaintFilingDays;
    output[`Cheque Bounce Notice Deadline (${noticeDays} Days)`] = addDays(
      input.chequeDishonourMemoDate,
      noticeDays
    );
    output["Cheque Bounce Rule"] =
      `${noticeDays} days from bank Return Memo to send Demand Notice -> ${cureDays} days payment window -> ${filingDays} days to file Magistrate complaint.`;
  }

  if (input.includeDraftPack) {
    output["Bilingual Pleading Sections"] = [
      "Memo of Parties & Jurisdictional Averment",
      `Applicable Code Heading (${substantiveCode} / ${proceduralCode})`,
      "Chronological Facts & Statutory Timelines",
      "Verification & Affidavit Blocks (English + Regional Option)",
    ];
  }

  return {
    deterministicOutput: output,
    groundedSummary: `Substantive charges follow ${substantiveCode}, while procedural steps follow ${proceduralCode}.`,
    sourceRefs: [
      "BNSS Sec 531",
      "BNS Sec 358",
      "Constitution Art. 20(1)",
      "NI Act Sec 138",
      ...schedules.scheduleSourceRefs.filter(
        (r) => r.includes("CRIM") || r.includes("NI138") || r.includes("DEFAULT")
      ),
    ],
  };
}

export function runLawFirmCommercialSla(
  input: {
    summonsServedDate: string;
    urgentInterimRelief: boolean;
    mediationCompleted: boolean;
    includeEfilingPack?: boolean;
    referenceDate?: string;
  },
  schedules: DeterministicScheduleBundle = DEFAULT_IN_RATE_SCHEDULES
): DeterministicResult {
  const today = input.referenceDate || new Date().toISOString().slice(0, 10);
  const baseDays = schedules.commercialCourts.baselineDays;
  const maxDays = schedules.commercialCourts.absoluteForfeitureDays;
  const baseline30 = addDays(input.summonsServedDate, baseDays);
  const absolute120 = addDays(input.summonsServedDate, maxDays);
  const daysToForfeiture = daysBetween(today, absolute120);

  const sec12aStatus =
    input.urgentInterimRelief || input.mediationCompleted
      ? "Compliant (May proceed with suit)"
      : "Blocked — Mandatory Pre-Institution Mediation required first";

  const wsStatus =
    daysToForfeiture < 0
      ? `Forfeited — Past ${maxDays}-day absolute cap`
      : daysBetween(today, baseline30) >= 0
      ? `Within initial ${baseDays}-day window`
      : `Extended window (${daysToForfeiture} days remaining before absolute ${maxDays}-day lock)`;

  const output: Record<string, unknown> = {
    "Pre-Institution Mediation (Sec 12A)": sec12aStatus,
    [`${baseDays}-Day Standard Deadline`]: baseline30,
    [`${maxDays}-Day Absolute Forfeiture Lock`]: absolute120,
    "Written Statement Status": wsStatus,
  };

  if (input.includeEfilingPack) {
    output["e-Filing 3.0 Assembly Spec"] = {
      format: "A4 Searchable PDF with OCR layer",
      sizeCap: `${schedules.commercialCourts.efilingMaxMbHighCourt} MB (e-Filing 3.0) / ${schedules.commercialCourts.efilingMaxMbAppellate} MB (Supreme Court & Appellate)`,
      bookmarks: [
        "1. Index",
        "2. Synopsis & List of Dates",
        "3. Main Petition / Written Statement",
        "4. Vakalatnama",
        "5. Notarized Affidavit & Statement of Truth",
        "6. Sequential Annexures",
      ],
    };
  }

  return {
    deterministicOutput: output,
    groundedSummary: `Sec 12A status: ${sec12aStatus}. Written Statement absolute ${maxDays}-day deadline falls on ${absolute120} (${wsStatus}).`,
    sourceRefs: [
      "Commercial Courts Act Sec 12A",
      "Patil Automation (SC 2022)",
      "SCG Contracts (SC 2019)",
      ...schedules.scheduleSourceRefs.filter((r) => r.includes("CCA") || r.includes("DEFAULT")),
    ],
  };
}

export function runCaTaxDinRouter(
  input: {
    periodStartYear: number;
    taxDomain: "INCOME_TAX" | "GST";
    hasValidDin: boolean;
    disputedTaxInr: number;
    includeScnReplyPack?: boolean;
  },
  schedules: DeterministicScheduleBundle = DEFAULT_IN_RATE_SCHEDULES
): DeterministicResult {
  const isIncomeTax2025 =
    input.taxDomain === "INCOME_TAX" && input.periodStartYear >= schedules.tax.itTransitionStartYear;
  const isGstSec74A =
    input.taxDomain === "GST" && input.periodStartYear >= schedules.tax.gstSec74aStartYear;

  const governingRegime =
    input.taxDomain === "INCOME_TAX"
      ? isIncomeTax2025
        ? "Income-tax Act, 2025 (Tax Year framework)"
        : "Income-tax Act, 1961 (Previous / Assessment Year framework)"
      : isGstSec74A
      ? "CGST Act Section 74A (Unified 42-month SCN / 12-month order framework)"
      : "CGST Act Section 73 / 74 (Legacy non-fraud vs fraud framework)";

  const dinStatus = input.hasValidDin
    ? "Valid DIN present on notice"
    : "Missing valid DIN — Strong ground to challenge as invalid/non est (Circular 19/2019)";

  const firstAppealPct =
    input.taxDomain === "GST"
      ? schedules.tax.gstFirstAppealPreDepositPct
      : schedules.tax.itAppealPreDepositPct;
  const firstAppealPreDepositInr = Math.round((input.disputedTaxInr * firstAppealPct) / 100);
  const gstatPreDepositInr =
    input.taxDomain === "GST"
      ? Math.round((input.disputedTaxInr * schedules.tax.gstPreDepositGstatPct) / 100)
      : 0;

  const output: Record<string, unknown> = {
    "Applicable Tax Law": governingRegime,
    "DIN Validity Audit": dinStatus,
    [`First Appeal Pre-Deposit (${firstAppealPct}%)`]: `Rs ${firstAppealPreDepositInr.toLocaleString("en-IN")}`,
    ...(gstatPreDepositInr > 0
      ? {
          [`GSTAT Additional Pre-Deposit (${schedules.tax.gstPreDepositGstatPct}%)`]: `Rs ${gstatPreDepositInr.toLocaleString("en-IN")}`,
        }
      : {}),
    "Section Transition Note":
      input.taxDomain === "INCOME_TAX"
        ? "1961 Act Sec 132 -> 2025 Act Sec 247 | Sec 4 -> Sec 2 | Sec 133 -> Sec 252"
        : `FY ${schedules.tax.gstSec74aStartYear}-${String(schedules.tax.gstSec74aStartYear + 1).slice(-2)} onwards falls under unified Section 74A`,
  };

  if (input.includeScnReplyPack) {
    output["Structured Reply Outline"] = [
      input.hasValidDin
        ? "1. Preliminary Jurisdictional & Limitation Objections"
        : "1. Preliminary Void Ab Initio Objection: Missing Mandatory DIN",
      "2. Books vs Return Reconciliation (AIS/26AS or GSTR-2B/3B)",
      "3. Precedent-Backed Legal Grounds",
      "4. Request for Personal Hearing (Sec 75(4) CGST / Faceless Sec 144B)",
    ];
  }

  return {
    deterministicOutput: output,
    groundedSummary: `${governingRegime}. DIN status: ${dinStatus}. Estimated first-appeal pre-deposit: Rs ${firstAppealPreDepositInr.toLocaleString("en-IN")}.`,
    sourceRefs: [
      "Income-tax Act, 2025",
      "CBDT Circular 19/2019",
      "CGST Sec 74A",
      ...schedules.scheduleSourceRefs.filter(
        (r) => r.includes("IT_") || r.includes("GST") || r.includes("DEFAULT")
      ),
    ],
  };
}

export function runCsFcraThresholdAudit(
  input: {
    foreignReceiptsInr: number;
    adminExpenseInr: number;
    plannedSubGrantInr: number;
    paidUpCapitalCr: number;
    turnoverCr: number;
    transactionDate?: string;
    includeCompliancePack?: boolean;
  },
  schedules: DeterministicScheduleBundle = DEFAULT_IN_RATE_SCHEDULES
): DeterministicResult {
  const adminPercent =
    input.foreignReceiptsInr > 0
      ? Number(((input.adminExpenseInr / input.foreignReceiptsInr) * 100).toFixed(2))
      : 0;
  const adminCap = schedules.fcra.adminCapPct;
  const fcraCapStatus =
    adminPercent <= adminCap
      ? `Compliant (${adminPercent}% vs ${adminCap}% limit)`
      : `Breach Risk (${adminPercent}% exceeds strict ${adminCap}% limit)`;
  const subGrantStatus =
    input.plannedSubGrantInr > 0
      ? schedules.fcra.subGrantingAllowed
        ? "Allowed under pre-2020 FCRA regime (verify recipient registration)"
        : "Prohibited — Onward transfers/sub-grants barred post-2020 FCRA amendment"
      : "Compliant (No onward sub-granting)";

  const triggersSecretarialAudit =
    input.paidUpCapitalCr >= schedules.mca.secretarialAuditPaidUpCr ||
    input.turnoverCr >= schedules.mca.secretarialAuditTurnoverCr;
  const triggersCsr = input.turnoverCr >= schedules.mca.csrTurnoverCr;
  const triggersInternalAudit =
    input.paidUpCapitalCr >= schedules.mca.internalAuditPaidUpCr ||
    input.turnoverCr >= schedules.mca.internalAuditTurnoverCr;

  const output: Record<string, unknown> = {
    ...(input.transactionDate ? { "Evaluated Transaction Date": input.transactionDate } : {}),
    "FCRA Administrative Expense Ratio": fcraCapStatus,
    "Sub-Granting Compliance": subGrantStatus,
    "Primary Receipt Bank Rule": schedules.fcra.primaryBankName,
    "Secretarial Audit (Form MR-3)": triggersSecretarialAudit ? "Mandatory" : "Not triggered by size",
    "Internal Auditor (Sec 138)": triggersInternalAudit ? "Mandatory" : "Not triggered by size",
    "CSR Mandate (Sec 135)": triggersCsr ? "Mandatory" : "Check net worth / net profit",
  };

  if (input.includeCompliancePack) {
    output["Compliance Deliverables"] = [
      "Form FC-4 Annual Return Pack (Dec 31 deadline) + CA Certificate checklist",
      "SBI Primary Account vs Utilization Account Reconciliation",
      "Board & General Meeting Minutes Pack (SS-1 / SS-2)",
      "Insider Trading SDD Log & Quarterly PCS Certificate",
    ];
  }

  return {
    deterministicOutput: output,
    groundedSummary: `FCRA Admin Spend: ${fcraCapStatus}. Sub-granting: ${subGrantStatus}. Secretarial Audit required: ${triggersSecretarialAudit ? "Yes" : "No"}.`,
    sourceRefs: [
      "FCRA Amendment Act, 2020",
      "FCRA Sec 17",
      "Companies Act, 2013 Sec 204",
      ...schedules.scheduleSourceRefs.filter(
        (r) => r.includes("FCRA") || r.includes("MCA") || r.includes("DEFAULT")
      ),
    ],
  };
}

export function classifyIntentDeterministic(query: string): {
  detectedIntent: string;
  confidence: number;
  threshold: number;
  customerSegment: PersonaCode;
  suggestedServiceCode: string | null;
  isGap: boolean;
  gapType: "INTENT_BELOW_THRESHOLD" | "UNSUPPORTED_CAPABILITY" | null;
  sanitizedSummary: string;
  previewSummary: string;
} {
  const lower = query.toLowerCase();
  const sanitizedSummary = query
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, "[PAN_REDACTED]")
    .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, "[AADHAAR_REDACTED]")
    .replace(/\b\d{10}\b/g, "[PHONE_REDACTED]")
    .trim()
    .slice(0, 280);

  const rules: Array<{
    keywords: string[];
    intent: string;
    segment: PersonaCode;
    serviceCode: string;
    preview: string;
  }> = [
    {
      keywords: ["consumer", "ejagriti", "e-jagriti", "refund", "defective", "insurance", "warranty", "claim", "delivery", "dcdrc", "ncdrc"],
      intent: "CITIZEN_CONSUMER_EJAGRITI",
      segment: "CITIZEN",
      serviceCode: "CITIZEN_EJAGRITI_TRIAGE",
      preview: "We can check your 2-year eligibility, calculate your exact consumer forum fee, and prepare your notice & e-Jagriti filing packet.",
    },
    {
      keywords: ["bnss", "crpc", "ipc", "bns", "fir", "bail", "138", "cheque", "peshi", "criminal", "older case"],
      intent: "ADVOCATE_CRIMINAL_OR_NI138",
      segment: "SOLO_ADVOCATE",
      serviceCode: "ADVOCATE_BNSS531_RESOLVER",
      preview: "We can tell you which criminal code applies based on offence and FIR dates, track cheque-bounce timelines, and prepare bilingual drafts.",
    },
    {
      keywords: ["commercial court", "120 day", "12a", "written statement", "efiling", "e-filing", "clerk", "conflict", "arbitration", "deadline"],
      intent: "LAWFIRM_COMMERCIAL_EFILING",
      segment: "LAW_FIRM",
      serviceCode: "LAWFIRM_COMMERCIAL_SLA",
      preview: "We can track your non-extendable Commercial Court filing deadlines, check mediation rules, and prepare indexed e-Filing 3.0 bundles.",
    },
    {
      keywords: ["gst", "drc-01", "asmt-10", "74a", "din", "income tax", "148a", "itat", "gstat", "tax", "notice", "audit"],
      intent: "CA_TAX_SCN_AND_DIN",
      segment: "CA",
      serviceCode: "CA_TAX_DIN_ROUTER",
      preview: "We can check notice DIN validity, route between legacy and new tax laws by financial year, calculate appeal pre-deposits, and draft replies.",
    },
    {
      keywords: ["fcra", "fc-4", "ngo", "foreign", "sbi", "sebi", "sdd", "lodr", "mca", "roc", "company secretary", "board", "compliance"],
      intent: "CS_FCRA_SEBI_MCA",
      segment: "CS",
      serviceCode: "CS_FCRA_THRESHOLD_AUDIT",
      preview: "We can check your FCRA 20% administrative expense limit, verify company-size compliance mandates, and organize annual filing packs.",
    },
  ];

  let best: (typeof rules)[number] | null = null;
  let hits = 0;
  for (const r of rules) {
    const count = r.keywords.filter((kw) => lower.includes(kw)).length;
    if (count > hits) {
      hits = count;
      best = r;
    }
  }

  const threshold = BRAND_CONFIG.flywheel.intentConfidenceThreshold;
  if (!best || hits === 0) {
    return {
      detectedIntent: "UNMAPPED_DOMAIN_QUERY",
      confidence: 0.32,
      threshold,
      customerSegment: "CITIZEN",
      suggestedServiceCode: null,
      isGap: true,
      gapType: "INTENT_BELOW_THRESHOLD",
      sanitizedSummary,
      previewSummary:
        "We don't have an automated workflow for this exact topic yet. Your question has been noted for our legal and tax team to review, verify, and add to the platform.",
    };
  }

  const confidence = Math.min(0.96, Number((0.72 + (hits - 1) * 0.08).toFixed(2)));
  return {
    detectedIntent: best.intent,
    confidence,
    threshold,
    customerSegment: best.segment,
    suggestedServiceCode: best.serviceCode,
    isGap: false,
    gapType: null,
    sanitizedSummary,
    previewSummary: best.preview,
  };
}
