import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { applyCreditDelta } from "@/lib/credits";
import {
  runAdvocateBnssResolver,
  runCaTaxDinRouter,
  runCitizenEjagriti,
  runCsFcraThresholdAudit,
  runLawFirmCommercialSla,
  type DeterministicResult,
} from "@/lib/deterministic-engines";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please register or sign in to execute freemium or credit-gated services." },
      { status: 401 }
    );
  }

  let body: { serviceCode?: string; input?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const serviceCode = body.serviceCode ?? "";
  const input = body.input ?? {};
  const start = Date.now();

  let result: DeterministicResult;
  switch (serviceCode) {
    case "CITIZEN_EJAGRITI_TRIAGE":
    case "CITIZEN_EJAGRITI_PACKET":
      result = runCitizenEjagriti({
        causeOfActionDate: String(input.causeOfActionDate || "2025-04-10"),
        considerationInr: Number(input.considerationInr || 185000),
        pincode: String(input.pincode || "500081"),
        category: String(input.category || "INSURANCE_REJECTION"),
        includeFilingPack: serviceCode === "CITIZEN_EJAGRITI_PACKET",
      });
      break;
    case "ADVOCATE_BNSS531_RESOLVER":
    case "ADVOCATE_PLEADING_PACK":
      result = runAdvocateBnssResolver({
        offenceDate: String(input.offenceDate || "2024-05-15"),
        firDate: String(input.firDate || "2024-07-12"),
        chequeDishonourMemoDate: input.chequeDishonourMemoDate
          ? String(input.chequeDishonourMemoDate)
          : undefined,
        includeDraftPack: serviceCode === "ADVOCATE_PLEADING_PACK",
      });
      break;
    case "LAWFIRM_COMMERCIAL_SLA":
    case "LAWFIRM_EFILING3_COMPILER":
      result = runLawFirmCommercialSla({
        summonsServedDate: String(input.summonsServedDate || "2026-10-15"),
        urgentInterimRelief: Boolean(input.urgentInterimRelief),
        mediationCompleted: Boolean(input.mediationCompleted ?? true),
        includeEfilingPack: serviceCode === "LAWFIRM_EFILING3_COMPILER",
      });
      break;
    case "CA_TAX_DIN_ROUTER":
    case "CA_SCN_REPLY_PACK":
      result = runCaTaxDinRouter({
        periodStartYear: Number(input.periodStartYear || 2024),
        taxDomain: input.taxDomain === "INCOME_TAX" ? "INCOME_TAX" : "GST",
        hasValidDin: Boolean(input.hasValidDin ?? false),
        disputedTaxInr: Number(input.disputedTaxInr || 1200000),
        includeScnReplyPack: serviceCode === "CA_SCN_REPLY_PACK",
      });
      break;
    case "CS_FCRA_THRESHOLD_AUDIT":
    case "CS_SEBI_FC4_PACK":
      result = runCsFcraThresholdAudit({
        foreignReceiptsInr: Number(input.foreignReceiptsInr || 5000000),
        adminExpenseInr: Number(input.adminExpenseInr || 850000),
        plannedSubGrantInr: Number(input.plannedSubGrantInr || 0),
        paidUpCapitalCr: Number(input.paidUpCapitalCr || 60),
        turnoverCr: Number(input.turnoverCr || 180),
        includeCompliancePack: serviceCode === "CS_SEBI_FC4_PACK",
      });
      break;
    default:
      return NextResponse.json({ error: `Unsupported service code: ${serviceCode}` }, { status: 400 });
  }

  const latencyMs = Math.max(1, Date.now() - start);

  try {
    const txOut = await withTransaction(async (client) => {
      const svcRes = await client.query<{ code: string; title: string; credit_cost: number }>(
        `SELECT code, title, credit_cost FROM public.service_catalog WHERE code = $1 AND is_active = TRUE`,
        [serviceCode]
      );
      const svc = svcRes.rows[0];
      if (!svc) {
        throw new Error("SERVICE_NOT_FOUND");
      }

      let balanceAfter = user.creditBalance;
      if (svc.credit_cost > 0) {
        const debit = await applyCreditDelta(client, {
          userId: user.id,
          delta: -svc.credit_cost,
          txType: "SERVICE_SPEND",
          serviceCode: svc.code,
          description: `Executed paid deterministic service: ${svc.title}`,
          metadata: { latencyMs },
        });
        balanceAfter = debit.balanceAfter;
      }

      const execRes = await client.query<{ id: string }>(
        `INSERT INTO public.service_executions (
          user_id, service_code, credits_spent, input_payload,
          deterministic_output, grounded_summary, source_refs_json, latency_ms
        ) VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6, $7::jsonb, $8)
        RETURNING id`,
        [
          user.id,
          svc.code,
          svc.credit_cost,
          JSON.stringify(input),
          JSON.stringify(result.deterministicOutput),
          result.groundedSummary,
          JSON.stringify(result.sourceRefs),
          latencyMs,
        ]
      );

      await client.query(
        `INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, metadata_json)
         VALUES ($1, 'SERVICE_EXECUTED', 'SERVICE_EXECUTION', $2, $3::jsonb)`,
        [
          user.id,
          execRes.rows[0].id,
          JSON.stringify({ serviceCode: svc.code, creditsSpent: svc.credit_cost, deterministic: true }),
        ]
      );

      return { executionId: execRes.rows[0].id, creditsSpent: svc.credit_cost, balanceAfter };
    });

    return NextResponse.json({
      ok: true,
      executionId: txOut.executionId,
      creditsSpent: txOut.creditsSpent,
      creditBalance: txOut.balanceAfter,
      latencyMs,
      deterministic: true,
      ...result,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Service execution failed.";
    if (msg.startsWith("Insufficient credits")) {
      return NextResponse.json({ error: msg }, { status: 402 });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
