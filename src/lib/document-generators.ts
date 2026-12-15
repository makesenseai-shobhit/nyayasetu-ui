import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import JSZip from "jszip";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { isPaidPackService } from "@/config/brand";

export const MAX_EJAGRITI_PDF_BYTES = 10 * 1024 * 1024;
export const MAX_EJAGRITI_BUNDLE_BYTES = 20 * 1024 * 1024;

export interface ExecutionArtifactPayload {
  executionId: string;
  serviceCode: string;
  serviceTitle: string;
  creditsSpent: number;
  userFullName: string;
  userEmail: string;
  createdAt: string;
  inputPayload: Record<string, unknown>;
  deterministicOutput: Record<string, unknown>;
  groundedSummary: string;
  sourceRefs: string[];
}

/**
 * Normalizes text so pdf-lib's StandardFonts (WinAnsi) never throws on symbols
 * like rupee signs, em-dashes, arrows, or non-Latin scripts.
 */
export function toPdfSafeText(raw: string): string {
  return raw
    .replaceAll("₹", "Rs ")
    .replaceAll("—", " - ")
    .replaceAll("–", "-")
    .replaceAll("→", "->")
    .replaceAll("↔", "<->")
    .replaceAll("≤", "<=")
    .replaceAll("≥", ">=")
    .replaceAll("“", '"')
    .replaceAll("”", '"')
    .replaceAll("’", "'")
    .replaceAll("‘", "'")
    .replaceAll("·", "|")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "?");
}

function flattenValueLines(value: unknown, indent = 0): string[] {
  const pad = " ".repeat(indent * 2);
  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      if (item && typeof item === "object") {
        return flattenValueLines(item, indent + 1);
      }
      return [`${pad}- ${String(item)}`];
    });
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) => {
      if (v && typeof v === "object") {
        return [`${pad}${k}:`, ...flattenValueLines(v, indent + 1)];
      }
      return [`${pad}${k}: ${String(v)}`];
    });
  }
  return [`${pad}${String(value)}`];
}

function buildTemplateDraftSections(
  payload: ExecutionArtifactPayload
): Array<{ heading: string; paragraphs: string[] }> {
  const { serviceCode, inputPayload, deterministicOutput, userFullName } = payload;

  switch (serviceCode) {
    case "CITIZEN_EJAGRITI_PACKET": {
      const amount = Number(inputPayload.considerationInr || 185000).toLocaleString("en-IN");
      const causeDate = String(inputPayload.causeOfActionDate || "2025-04-10");
      const pincode = String(inputPayload.pincode || "500081");
      const category = String(inputPayload.category || "CONSUMER_DISPUTE");
      const forum = String(deterministicOutput["Recommended Forum"] || "District Consumer Commission");
      const fee = String(deterministicOutput["Official Filing Fee"] || "Rs 0");
      return [
        {
          heading: "1. 15-Day Pre-Litigation Demand Notice (Registered Post AD / Email)",
          paragraphs: [
            `Date: ${new Date(payload.createdAt).toISOString().slice(0, 10)}`,
            "To: [Opposite Party Legal / Grievance Officer Name & Registered Address]",
            `Subject: Formal 15-Day Pre-Litigation Demand Notice under Consumer Protection Act, 2019 (${category})`,
            `Dear Sir/Madam, I, ${userFullName} (PIN: ${pincode}), paid Rs ${amount} as consideration in connection with the above matter. The cause of action arose on ${causeDate}. Despite repeated follow-ups, the defect/deficiency in service remains unresolved.`,
            "You are hereby called upon to cure the deficiency / refund Rs " +
              amount +
              " along with applicable interest and compensation within 15 days of receipt of this notice, failing which I shall be constrained to initiate consumer proceedings before the " +
              forum +
              " via e-Jagriti (e-jagriti.gov.in) at your risk as to costs.",
          ],
        },
        {
          heading: "2. National Consumer Helpline (NCH 1915) Grievance Summary",
          paragraphs: [
            `Complainant: ${userFullName} | PIN: ${pincode} | Category: ${category}`,
            `Consideration Paid: Rs ${amount} | Cause of Action Date: ${causeDate}`,
            "Action Note: Log ticket on consumerhelpline.gov.in or call 1915 and save the NCH Docket Number as Annexure A-1.",
          ],
        },
        {
          heading: "3. e-Jagriti Filing Proforma, Memo of Parties & Sworn Affidavit Outline",
          paragraphs: [
            `Forum: ${forum} | Statutory Fee: ${fee}`,
            "Required Sequence: (1) Index, (2) Proforma CC, (3) Synopsis & List of Dates, (4) Memo of Parties, (5) Main Complaint + Notarized Affidavit, (6) Numbered Annexures (each PDF strictly <= 10 MB).",
            "Verification: I, " +
              userFullName +
              ", verify that the contents of paragraphs 1 to [N] are true to my personal knowledge and supported by annexed invoices, receipts, and correspondence.",
          ],
        },
      ];
    }

    case "ADVOCATE_PLEADING_PACK": {
      const offenceDate = String(inputPayload.offenceDate || "2024-05-15");
      const firDate = String(inputPayload.firDate || "2024-07-12");
      const subCode = String(deterministicOutput["Substantive Penal Law"] || "IPC 1860 / BNS 2023");
      const procCode = String(deterministicOutput["Criminal Procedure Code"] || "CrPC 1973 / BNSS 2023");
      return [
        {
          heading: "1. Saving-Clause & Statutory Header",
          paragraphs: [
            `Offence Date: ${offenceDate} | FIR Registration Date: ${firDate}`,
            `Substantive Law: ${subCode}`,
            `Procedural Code: ${procCode}`,
          ],
        },
        {
          heading: "2. Memo of Parties & Jurisdictional Averment (Bilingual Ready)",
          paragraphs: [
            "IN THE COURT OF [HON'BLE JUDICIAL MAGISTRATE / SESSIONS JUDGE / HIGH COURT]",
            `Applicant / Complainant: ${userFullName} [Substitute Client Name & Address]`,
            "Versus: [Respondent / State / Accused Particulars]",
            "Prayer & Verification Block: Drafted with space for English and State Vernacular Affidavit verification.",
          ],
        },
      ];
    }

    case "LAWFIRM_EFILING3_COMPILER": {
      const summonsDate = String(inputPayload.summonsServedDate || "2026-10-15");
      const deadline120 = String(deterministicOutput["120-Day Absolute Forfeiture Lock"] || "");
      return [
        {
          heading: "1. Commercial Courts Act SLA & Sec 12A Compliance Note",
          paragraphs: [
            `Summons Served Date: ${summonsDate} | Absolute 120-Day Forfeiture Lock: ${deadline120}`,
            `Sec 12A Status: ${String(deterministicOutput["Pre-Institution Mediation (Sec 12A)"] || "")}`,
          ],
        },
        {
          heading: "2. e-Filing 3.0 Bookmark Tree & Registry Checklist",
          paragraphs: [
            "Format Specification: A4 Searchable PDF/A with OCR layer, continuous index-matched pagination, metadata scrubbed.",
            "Volume Caps: Split at <= 25 MB (Supreme Court & Appellate) or <= 50 MB (e-Filing 3.0 High Court / District).",
            "Required Sections: 1. Index -> 2. Synopsis & List of Dates -> 3. Main Pleading -> 4. Vakalatnama -> 5. Statement of Truth & Affidavit -> 6. Sequential Annexures.",
          ],
        },
      ];
    }

    case "CA_SCN_REPLY_PACK": {
      const taxDomain = String(inputPayload.taxDomain || "GST");
      const periodStartYear = String(inputPayload.periodStartYear || "2024");
      const disputedTaxInr = Number(inputPayload.disputedTaxInr || 1200000).toLocaleString("en-IN");
      return [
        {
          heading: `1. Preliminary Jurisdictional & DIN Validity Objections (${taxDomain})`,
          paragraphs: [
            `Tax Period Starting Year: ${periodStartYear} | Disputed Tax: Rs ${disputedTaxInr}`,
            `Governing Regime: ${String(deterministicOutput["Applicable Tax Law"] || "")}`,
            `DIN Audit Finding: ${String(deterministicOutput["DIN Validity Audit"] || "")}`,
          ],
        },
        {
          heading: "2. Point-by-Point Reply & Personal Hearing Request Template",
          paragraphs: [
            "Part A - Preliminary Legal Objections (Void Ab Initio / Limitation Check per Brandix & Circular 19/2019).",
            "Part B - Reconciliation Matrix (AIS / Form 26AS / GSTR-2B vs GSTR-3B Books Reconciliation).",
            "Part C - Prayer & Statutory Hearing Request under Section 75(4) CGST Act / Section 144B Income-tax Act.",
          ],
        },
      ];
    }

    case "CS_SEBI_FC4_PACK": {
      return [
        {
          heading: "1. FCRA 20% Cap, Primary Bank & MCA Governance Matrix",
          paragraphs: [
            `FCRA Admin Ratio: ${String(deterministicOutput["FCRA Administrative Expense Ratio"] || "")}`,
            `Sub-Granting Status: ${String(deterministicOutput["Sub-Granting Compliance"] || "")}`,
            `Primary Account Mandate: ${String(deterministicOutput["Primary Receipt Bank Rule"] || "")}`,
          ],
        },
        {
          heading: "2. Form FC-4, SS-1/SS-2 & SEBI SDD Action Checklist",
          paragraphs: [
            "1. Reconcile SBI New Delhi Main Branch Primary FCRA Receipts against Utilization Accounts.",
            "2. Obtain Chartered Accountant certificate confirming <= 20% administrative spend prior to Dec 31 Form FC-4 filing.",
            "3. Record Board / Committee resolutions per ICSI SS-1 / SS-2 and update tamper-proof SEBI PIT SDD log.",
          ],
        },
      ];
    }

    default:
      return [
        {
          heading: "1. Deterministic Verification Report",
          paragraphs: [payload.groundedSummary],
        },
      ];
  }
}

export async function buildDeliverablePdf(payload: ExecutionArtifactPayload): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(toPdfSafeText(`NyayaSetu - ${payload.serviceTitle}`));
  pdfDoc.setCreator("NyayaSetu Deterministic Legal & Compliance Engine");

  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const PAGE_WIDTH = 595.28; // A4
  const PAGE_HEIGHT = 841.89;
  const MARGIN = 48;
  const MAX_LINE_WIDTH = PAGE_WIDTH - MARGIN * 2;

  let page: PDFPage = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let cursorY = PAGE_HEIGHT - MARGIN;

  const ensureSpace = (neededHeight: number) => {
    if (cursorY - neededHeight < MARGIN + 24) {
      page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      cursorY = PAGE_HEIGHT - MARGIN;
    }
  };

  const wrapAndDraw = (
    text: string,
    opts: { font: PDFFont; size: number; color?: ReturnType<typeof rgb>; indent?: number; lineGap?: number }
  ) => {
    const safe = toPdfSafeText(text);
    const indent = opts.indent ?? 0;
    const lineGap = opts.lineGap ?? 4;
    const availWidth = MAX_LINE_WIDTH - indent;

    const words = safe.split(/\s+/);
    const lines: string[] = [];
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (opts.font.widthOfTextAtSize(candidate, opts.size) <= availWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    if (lines.length === 0) lines.push("");

    for (const line of lines) {
      ensureSpace(opts.size + lineGap);
      page.drawText(line, {
        x: MARGIN + indent,
        y: cursorY,
        size: opts.size,
        font: opts.font,
        color: opts.color ?? rgb(0.09, 0.13, 0.19),
      });
      cursorY -= opts.size + lineGap;
    }
  };

  // Header Banner
  page.drawRectangle({
    x: MARGIN,
    y: PAGE_HEIGHT - MARGIN - 44,
    width: MAX_LINE_WIDTH,
    height: 44,
    color: rgb(0.043, 0.106, 0.204),
  });
  page.drawText(toPdfSafeText("NYAYASETU | VERIFIED LEGAL, TAX & COMPLIANCE DELIVERABLE"), {
    x: MARGIN + 12,
    y: PAGE_HEIGHT - MARGIN - 20,
    size: 10,
    font: boldFont,
    color: rgb(0.843, 0.698, 0.373),
  });
  page.drawText(toPdfSafeText(payload.serviceTitle), {
    x: MARGIN + 12,
    y: PAGE_HEIGHT - MARGIN - 36,
    size: 11,
    font: boldFont,
    color: rgb(1, 1, 1),
  });
  cursorY = PAGE_HEIGHT - MARGIN - 62;

  wrapAndDraw(`Execution ID: ${payload.executionId}`, { font: regularFont, size: 9, color: rgb(0.32, 0.38, 0.46) });
  wrapAndDraw(
    `Prepared For: ${payload.userFullName} (${payload.userEmail}) | Generated: ${payload.createdAt}`,
    { font: regularFont, size: 9, color: rgb(0.32, 0.38, 0.46) }
  );
  cursorY -= 8;

  wrapAndDraw("EXECUTIVE SUMMARY", { font: boldFont, size: 11, color: rgb(0.055, 0.486, 0.482) });
  wrapAndDraw(payload.groundedSummary, { font: regularFont, size: 10, lineGap: 5 });
  cursorY -= 10;

  wrapAndDraw("DETERMINISTIC AUDIT & CALCULATIONS", {
    font: boldFont,
    size: 11,
    color: rgb(0.043, 0.106, 0.204),
  });
  for (const [key, value] of Object.entries(payload.deterministicOutput)) {
    wrapAndDraw(`${key}:`, { font: boldFont, size: 9.5, lineGap: 3 });
    for (const line of flattenValueLines(value, 1)) {
      wrapAndDraw(line, { font: regularFont, size: 9.5, indent: 8, lineGap: 3 });
    }
    cursorY -= 2;
  }

  cursorY -= 8;
  wrapAndDraw("INPUT PARAMETERS RECORDED", {
    font: boldFont,
    size: 11,
    color: rgb(0.043, 0.106, 0.204),
  });
  for (const [k, v] of Object.entries(payload.inputPayload)) {
    wrapAndDraw(`- ${k}: ${String(v)}`, { font: regularFont, size: 9, indent: 6 });
  }

  if (isPaidPackService(payload.serviceCode)) {
    cursorY -= 8;
    for (const section of buildTemplateDraftSections(payload)) {
      wrapAndDraw(section.heading.toUpperCase(), {
        font: boldFont,
        size: 10.5,
        color: rgb(0.055, 0.486, 0.482),
      });
      for (const p of section.paragraphs) {
        wrapAndDraw(p, { font: regularFont, size: 9.5, indent: 6, lineGap: 4 });
      }
      cursorY -= 6;
    }
  }

  cursorY -= 8;
  wrapAndDraw("STATUTORY & REGULATORY REFERENCES", {
    font: boldFont,
    size: 10,
    color: rgb(0.043, 0.106, 0.204),
  });
  for (const ref of payload.sourceRefs) {
    wrapAndDraw(`- ${ref}`, { font: regularFont, size: 9, indent: 6 });
  }

  cursorY -= 10;
  wrapAndDraw(
    "Disclaimer: Deterministic rules calculation & informational draft generated by NyayaSetu (India region ap-south-1). Not a substitute for formal legal representation.",
    { font: regularFont, size: 8, color: rgb(0.4, 0.45, 0.52) }
  );

  // Add page footer numbers
  const pages = pdfDoc.getPages();
  pages.forEach((p, idx) => {
    p.drawText(toPdfSafeText(`Page ${idx + 1} of ${pages.length} | NyayaSetu Deterministic Pack`), {
      x: MARGIN,
      y: 24,
      size: 8,
      font: regularFont,
      color: rgb(0.45, 0.5, 0.56),
    });
  });

  const bytes = await pdfDoc.save();
  if (bytes.byteLength > MAX_EJAGRITI_PDF_BYTES) {
    throw new Error("Generated PDF exceeded the 10 MB e-Jagriti single-file limit.");
  }
  return Buffer.from(bytes);
}

export async function buildDeliverableDocx(payload: ExecutionArtifactPayload): Promise<Buffer> {
  const sections = buildTemplateDraftSections(payload);
  const children: Paragraph[] = [
    new Paragraph({
      text: "NYAYASETU — EDITABLE LEGAL, TAX & COMPLIANCE PACK",
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.LEFT,
    }),
    new Paragraph({
      children: [
        new TextRun({ text: payload.serviceTitle, bold: true, size: 26 }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Prepared for ${payload.userFullName} (${payload.userEmail}) | Execution ID: ${payload.executionId}`,
          size: 18,
          color: "526075",
        }),
      ],
    }),
    new Paragraph({ text: "" }),
    new Paragraph({ text: "Executive Summary", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: payload.groundedSummary }),
    new Paragraph({ text: "" }),
    new Paragraph({ text: "Deterministic Findings & Schedule Outputs", heading: HeadingLevel.HEADING_1 }),
  ];

  for (const [key, value] of Object.entries(payload.deterministicOutput)) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `${key}: `, bold: true })],
      })
    );
    for (const line of flattenValueLines(value, 1)) {
      children.push(new Paragraph({ text: line }));
    }
  }

  for (const sec of sections) {
    children.push(new Paragraph({ text: "" }));
    children.push(new Paragraph({ text: sec.heading, heading: HeadingLevel.HEADING_1 }));
    for (const para of sec.paragraphs) {
      children.push(new Paragraph({ text: para }));
    }
  }

  children.push(new Paragraph({ text: "" }));
  children.push(new Paragraph({ text: "Grounded Statutory & Case References", heading: HeadingLevel.HEADING_1 }));
  for (const ref of payload.sourceRefs) {
    children.push(new Paragraph({ text: `- ${ref}` }));
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });
  return Packer.toBuffer(doc);
}

export async function buildDeliverableZip(payload: ExecutionArtifactPayload): Promise<Buffer> {
  const [pdfBuf, docxBuf] = await Promise.all([
    buildDeliverablePdf(payload),
    buildDeliverableDocx(payload),
  ]);

  const zip = new JSZip();
  zip.file("01_Verified_Summary_and_Checklist.pdf", pdfBuf);
  zip.file("02_Editable_Draft_Templates.docx", docxBuf);
  zip.file(
    "03_Portal_Upload_Guide_and_Index.txt",
    [
      `NyayaSetu Portal Filing Bundle — ${payload.serviceTitle}`,
      `Execution ID: ${payload.executionId}`,
      `Generated At: ${payload.createdAt}`,
      "",
      "Portal Size & Format Verification:",
      `- PDF File Size: ${pdfBuf.byteLength} bytes (Limit: <= 10 MB for e-Jagriti / <= 25 MB SC / <= 50 MB e-Filing 3.0)`,
      "- Editable Word Document included for party details, notarization verification, and annexure numbering.",
      "",
      "Grounded Summary:",
      payload.groundedSummary,
      "",
      "References:",
      ...payload.sourceRefs.map((r) => `  * ${r}`),
    ].join("\n")
  );
  zip.file(
    "04_Execution_Provenance_Manifest.json",
    JSON.stringify(
      {
        executionId: payload.executionId,
        serviceCode: payload.serviceCode,
        creditsSpent: payload.creditsSpent,
        pdfByteLength: pdfBuf.byteLength,
        eJagritiSinglePdfLimitBytes: MAX_EJAGRITI_PDF_BYTES,
        withinSinglePdfLimit: pdfBuf.byteLength <= MAX_EJAGRITI_PDF_BYTES,
        sourceRefs: payload.sourceRefs,
      },
      null,
      2
    )
  );

  const zipBuf = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
  if (zipBuf.byteLength > MAX_EJAGRITI_BUNDLE_BYTES) {
    throw new Error("Generated ZIP bundle exceeded the 20 MB maximum archive limit.");
  }
  return zipBuf;
}
