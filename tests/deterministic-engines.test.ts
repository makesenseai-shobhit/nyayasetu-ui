import { describe, expect, it } from "vitest";
import {
  classifyIntentDeterministic,
  runAdvocateBnssResolver,
  runCaTaxDinRouter,
  runCitizenEjagriti,
  runCsFcraThresholdAudit,
  runLawFirmCommercialSla,
} from "@/lib/deterministic-engines";

describe("Citizen e-Jagriti deterministic engine (CPA 2019 & Rules 2020)", () => {
  it("computes Rs 0 fee and DCDRC for <= 5 lakh consideration within 2 years", () => {
    const res = runCitizenEjagriti({
      causeOfActionDate: "2025-04-10",
      considerationInr: 500_000,
      pincode: "500081",
      category: "INSURANCE_REJECTION",
      referenceDate: "2026-06-01",
    });
    expect(res.deterministicOutput["Recommended Forum"]).toBe("District Consumer Commission (DCDRC)");
    expect(res.deterministicOutput["Official Filing Fee"]).toBe("Rs 0");
    expect(res.deterministicOutput["Filing Eligibility"]).toBe("Within 2-year limit");
    expect(res.deterministicOutput["Last Date to File"]).toBe("2027-04-10");
    expect(res.deterministicOutput["Guidance"]).toBe("Suitable for self-filing");
  });

  it("applies Rules 2020 fee slabs and escalates > 50L (SCDRC) and > 2Cr (NCDRC)", () => {
    const scdrc = runCitizenEjagriti({
      causeOfActionDate: "2025-01-01",
      considerationInr: 7_500_000,
      pincode: "400001",
      category: "REAL_ESTATE",
      referenceDate: "2026-01-01",
    });
    expect(scdrc.deterministicOutput["Recommended Forum"]).toBe("State Consumer Commission (SCDRC)");
    expect(scdrc.deterministicOutput["Official Filing Fee"]).toBe("Rs 2,000");
    expect(scdrc.deterministicOutput["Guidance"]).toBe("Recommend consulting a verified Advocate");

    const ncdrc = runCitizenEjagriti({
      causeOfActionDate: "2025-01-01",
      considerationInr: 25_000_000,
      pincode: "110001",
      category: "REAL_ESTATE",
      referenceDate: "2026-01-01",
    });
    expect(ncdrc.deterministicOutput["Recommended Forum"]).toBe("National Consumer Commission (NCDRC)");
    expect(ncdrc.deterministicOutput["Official Filing Fee"]).toBe("Rs 3,000");
  });

  it("flags time-barred complaints (> 2 years) and includes condonation item in pack", () => {
    const res = runCitizenEjagriti({
      causeOfActionDate: "2023-01-01",
      considerationInr: 750_000,
      pincode: "560001",
      category: "ECOMMERCE_DEFECT",
      includeFilingPack: true,
      referenceDate: "2026-01-01",
    });
    expect(res.deterministicOutput["Official Filing Fee"]).toBe("Rs 200");
    expect(res.deterministicOutput["Filing Eligibility"]).toBe("Delay condonation application needed");
    const docs = res.deterministicOutput["e-Jagriti Document Order"] as string[];
    expect(docs.some((d) => d.includes("Condonation of Delay"))).toBe(true);
  });
});

describe("Advocate BNSS Sec 531 & Sec 138 NI Act resolver", () => {
  it("routes pre-July-2024 offence + post-July-2024 FIR cleanly under Art. 20(1) & BNSS", () => {
    const res = runAdvocateBnssResolver({
      offenceDate: "2024-05-15",
      firDate: "2024-07-12",
      chequeDishonourMemoDate: "2026-11-01",
    });
    expect(String(res.deterministicOutput["Substantive Penal Law"])).toContain("IPC 1860");
    expect(String(res.deterministicOutput["Criminal Procedure Code"])).toContain("BNSS 2023");
    expect(res.deterministicOutput["Cheque Bounce Notice Deadline (30 Days)"]).toBe("2026-12-01");
  });

  it("routes post-July-2024 offence + FIR under BNS/BNSS/BSA", () => {
    const res = runAdvocateBnssResolver({
      offenceDate: "2024-07-05",
      firDate: "2024-07-06",
      includeDraftPack: true,
    });
    expect(res.deterministicOutput["Substantive Penal Law"]).toBe("BNS 2023");
    expect(res.deterministicOutput["Evidence Law"]).toBe("Bharatiya Sakshya Adhiniyam, 2023");
    expect(Array.isArray(res.deterministicOutput["Bilingual Pleading Sections"])).toBe(true);
  });
});

describe("Law Firm Commercial Courts Sec 12A & 120-day forfeiture engine", () => {
  it("blocks suit when mediation not completed and no urgent interim relief", () => {
    const res = runLawFirmCommercialSla({
      summonsServedDate: "2026-10-01",
      urgentInterimRelief: false,
      mediationCompleted: false,
      referenceDate: "2026-10-15",
    });
    expect(String(res.deterministicOutput["Pre-Institution Mediation (Sec 12A)"])).toContain("Blocked");
    expect(res.deterministicOutput["30-Day Standard Deadline"]).toBe("2026-10-31");
    expect(res.deterministicOutput["120-Day Absolute Forfeiture Lock"]).toBe("2027-01-29");
    expect(res.deterministicOutput["Written Statement Status"]).toBe("Within initial 30-day window");
  });

  it("marks Written Statement forfeited strictly past 120 days", () => {
    const res = runLawFirmCommercialSla({
      summonsServedDate: "2026-01-01",
      urgentInterimRelief: true,
      mediationCompleted: false,
      referenceDate: "2026-06-01",
    });
    expect(String(res.deterministicOutput["Written Statement Status"])).toContain("Forfeited");
  });
});

describe("CA Income Tax 1961/2025, GST 74A & DIN router", () => {
  it("routes FY 2024+ GST to Sec 74A, computes 10%/20% pre-deposits, and flags missing DIN", () => {
    const res = runCaTaxDinRouter({
      periodStartYear: 2024,
      taxDomain: "GST",
      hasValidDin: false,
      disputedTaxInr: 1_000_000,
      includeScnReplyPack: true,
    });
    expect(String(res.deterministicOutput["Applicable Tax Law"])).toContain("Section 74A");
    expect(String(res.deterministicOutput["DIN Validity Audit"])).toContain("Missing valid DIN");
    expect(res.deterministicOutput["First Appeal Pre-Deposit (10%)"]).toBe("Rs 1,00,000");
    expect(res.deterministicOutput["GSTAT Additional Pre-Deposit (20%)"]).toBe("Rs 2,00,000");
  });

  it("routes Tax Year 2026+ Income Tax to Income-tax Act, 2025", () => {
    const res = runCaTaxDinRouter({
      periodStartYear: 2026,
      taxDomain: "INCOME_TAX",
      hasValidDin: true,
      disputedTaxInr: 500_000,
    });
    expect(String(res.deterministicOutput["Applicable Tax Law"])).toContain("Income-tax Act, 2025");
    expect(res.deterministicOutput["First Appeal Pre-Deposit (20%)"]).toBe("Rs 1,00,000");
  });
});

describe("CS FCRA 20% cap & MCA thresholds", () => {
  it("flags > 20% admin ratio and prohibited sub-granting post-2020", () => {
    const res = runCsFcraThresholdAudit({
      foreignReceiptsInr: 1_000_000,
      adminExpenseInr: 250_000,
      plannedSubGrantInr: 100_000,
      paidUpCapitalCr: 55,
      turnoverCr: 150,
    });
    expect(String(res.deterministicOutput["FCRA Administrative Expense Ratio"])).toContain("Breach Risk");
    expect(String(res.deterministicOutput["Sub-Granting Compliance"])).toContain("Prohibited");
    expect(res.deterministicOutput["Secretarial Audit (Form MR-3)"]).toBe("Mandatory");
    expect(res.deterministicOutput["Internal Auditor (Sec 138)"]).toBe("Mandatory");
    expect(res.deterministicOutput["CSR Mandate (Sec 135)"]).toBe("Check net worth / net profit");
  });
});

describe("Intent classification & DPDP PII redaction", () => {
  it("routes matching queries and scrubs PAN, Aadhaar, and phone numbers", () => {
    const res = classifyIntentDeterministic(
      "My GST notice DRC-01 for PAN ABCDE1234F phone 9876543210 Aadhaar 1234 5678 9012 lacks DIN"
    );
    expect(res.isGap).toBe(false);
    expect(res.customerSegment).toBe("CA");
    expect(res.sanitizedSummary).toContain("[PAN_REDACTED]");
    expect(res.sanitizedSummary).toContain("[PHONE_REDACTED]");
    expect(res.sanitizedSummary).toContain("[AADHAAR_REDACTED]");
    expect(res.sanitizedSummary).not.toContain("ABCDE1234F");
  });

  it("logs intent gap when confidence falls below threshold", () => {
    const res = classifyIntentDeterministic("Autonomous drone airspace customs duty valuation");
    expect(res.isGap).toBe(true);
    expect(res.confidence).toBeLessThan(res.threshold);
    expect(res.gapType).toBe("INTENT_BELOW_THRESHOLD");
  });
});
