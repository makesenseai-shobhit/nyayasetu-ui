import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getPool } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const pool = getPool();
  const [ledger, executions, consents, audits] = await Promise.all([
    pool.query(`SELECT * FROM public.credit_ledger WHERE user_id = $1 ORDER BY created_at DESC`, [user.id]),
    pool.query(`SELECT * FROM public.service_executions WHERE user_id = $1 ORDER BY created_at DESC`, [user.id]),
    pool.query(`SELECT * FROM public.dpdp_consents WHERE user_id = $1 ORDER BY created_at DESC`, [user.id]),
    pool.query(`SELECT * FROM public.audit_logs WHERE user_id = $1 ORDER BY created_at DESC`, [user.id]),
  ]);

  const exportPayload = {
    exportedAt: new Date().toISOString(),
    dpdpCompliance: "India Digital Personal Data Protection Act, 2023 — Right to Access",
    residencyRegion: user.dataResidencyRegion,
    profile: user,
    creditLedger: ledger.rows,
    serviceExecutions: executions.rows,
    dpdpConsents: consents.rows,
    auditLogs: audits.rows,
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="nyayasetu-dpdp-export-${user.referralCode}.json"`,
    },
  });
}
