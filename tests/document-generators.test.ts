import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { PAID_PACK_SERVICE_CODES } from "@/config/brand";
import {
  MAX_EJAGRITI_BUNDLE_BYTES,
  MAX_EJAGRITI_PDF_BYTES,
  buildDeliverableDocx,
  buildDeliverablePdf,
  buildDeliverableZip,
  toPdfSafeText,
  type ExecutionArtifactPayload,
} from "@/lib/document-generators";

function makeSamplePayload(serviceCode: string): ExecutionArtifactPayload {
  return {
    executionId: "11111111-2222-4333-8444-555555555555",
    serviceCode,
    serviceTitle: `Test Deliverable for ${serviceCode}`,
    creditsSpent: 20,
    userFullName: "Priya Sharma",
    userEmail: "priya@example.com",
    createdAt: "2026-12-15T10:00:00.000Z",
    inputPayload: {
      considerationInr: 185000,
      causeOfActionDate: "2025-04-10",
      pincode: "500081",
      taxDomain: "GST",
      periodStartYear: 2024,
      disputedTaxInr: 1200000,
    },
    deterministicOutput: {
      "Recommended Forum": "District Consumer Commission (DCDRC)",
      "Official Filing Fee": "Rs 0",
      "e-Jagriti Document Order": ["1. Index", "2. Proforma CC", "3. Complaint + Affidavit"],
    },
    groundedSummary: "₹1,85,000 claim → DCDRC — fee ₹0 (under ≤ 5L).",
    sourceRefs: ["Consumer Protection Act, 2019", "e-Jagriti Portal Guidelines"],
  };
}

describe("Deliverable Document Generators (PDF, DOCX, ZIP)", () => {
  it("sanitizes WinAnsi-unsafe symbols cleanly for pdf-lib", () => {
    const safe = toPdfSafeText("₹5,00,000 → ≤ threshold — नमस्ते");
    expect(safe).toContain("Rs 5,00,000 -> <= threshold  - ");
    expect(() => toPdfSafeText("₹100")).not.toThrow();
  });

  it("builds valid PDF, DOCX, and ZIP bundles within e-Jagriti size limits for all 5 paid packs", async () => {
    for (const code of PAID_PACK_SERVICE_CODES) {
      const payload = makeSamplePayload(code);
      const [pdfBuf, docxBuf, zipBuf] = await Promise.all([
        buildDeliverablePdf(payload),
        buildDeliverableDocx(payload),
        buildDeliverableZip(payload),
      ]);

      expect(pdfBuf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
      expect(pdfBuf.byteLength).toBeLessThanOrEqual(MAX_EJAGRITI_PDF_BYTES);

      expect(docxBuf.subarray(0, 2).toString("ascii")).toBe("PK");
      expect(docxBuf.byteLength).toBeGreaterThan(1500);

      expect(zipBuf.subarray(0, 2).toString("ascii")).toBe("PK");
      expect(zipBuf.byteLength).toBeLessThanOrEqual(MAX_EJAGRITI_BUNDLE_BYTES);

      const loadedZip = await JSZip.loadAsync(zipBuf);
      expect(Object.keys(loadedZip.files)).toEqual(
        expect.arrayContaining([
          "01_Verified_Summary_and_Checklist.pdf",
          "02_Editable_Draft_Templates.docx",
          "03_Portal_Upload_Guide_and_Index.txt",
          "04_Execution_Provenance_Manifest.json",
        ])
      );
      const manifestText = await loadedZip.file("04_Execution_Provenance_Manifest.json")?.async("string");
      const manifest = JSON.parse(manifestText || "{}") as { withinSinglePdfLimit?: boolean };
      expect(manifest.withinSinglePdfLimit).toBe(true);
    }
  });
});
