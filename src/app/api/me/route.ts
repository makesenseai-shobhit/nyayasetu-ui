import { NextResponse } from "next/server";
import { isSupportedLanguage } from "@/config/i18n";
import { clearSessionCookie, getSessionUser } from "@/lib/auth";
import { getPool, withTransaction } from "@/lib/db";
import { LANG_COOKIE_NAME } from "@/lib/language";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  const pool = getPool();
  const [ledger, executions, referrals, consents, audits, gaps] = await Promise.all([
    pool.query(
      `SELECT id, delta, balance_after, tx_type, service_code, description, created_at
       FROM public.credit_ledger WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30`,
      [user.id]
    ),
    pool.query(
      `SELECT e.id, e.service_code, s.title AS service_title, e.credits_spent,
              e.input_payload, e.deterministic_output, e.grounded_summary,
              e.source_refs_json, e.latency_ms, e.created_at
       FROM public.service_executions AS e
       JOIN public.service_catalog AS s ON s.code = e.service_code
       WHERE e.user_id = $1
       ORDER BY e.created_at DESC LIMIT 20`,
      [user.id]
    ),
    pool.query<{ total_invites: string; total_credits_earned: string }>(
      `SELECT COUNT(*)::text AS total_invites,
              COALESCE(SUM(credits_awarded), 0)::text AS total_credits_earned
       FROM public.referral_events
       WHERE referrer_user_id = $1`,
      [user.id]
    ),
    pool.query(
      `SELECT id, consent_version, purpose, granted, created_at
       FROM public.dpdp_consents WHERE user_id = $1 ORDER BY created_at DESC`,
      [user.id]
    ),
    pool.query(
      `SELECT id, action, resource_type, resource_id, metadata_json, created_at
       FROM public.audit_logs WHERE user_id = $1 ORDER BY created_at DESC LIMIT 25`,
      [user.id]
    ),
    pool.query(
      `SELECT id, customer_segment, sanitized_query_summary, top_detected_intent,
              confidence_score, threshold_applied, gap_type, notify_user, review_status, created_at
       FROM public.intent_gap_events
       WHERE user_id = $1 OR user_id IS NULL
       ORDER BY created_at DESC LIMIT 15`,
      [user.id]
    ),
  ]);

  return NextResponse.json({
    authenticated: true,
    user,
    referralStats: {
      totalInvites: Number(referrals.rows[0]?.total_invites ?? 0),
      totalCreditsEarned: Number(referrals.rows[0]?.total_credits_earned ?? 0),
    },
    creditLedger: ledger.rows,
    serviceExecutions: executions.rows,
    dpdpConsents: consents.rows,
    auditLogs: audits.rows,
    intentGapEvents: gaps.rows,
  });
}

// Update user preferences (e.g., preferredLanguage)
export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  let body: { preferredLanguage?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const preferredLanguage = body.preferredLanguage?.trim() ?? "";
  if (!isSupportedLanguage(preferredLanguage)) {
    return NextResponse.json({ error: "Unsupported preferredLanguage code." }, { status: 400 });
  }

  await withTransaction(async (client) => {
    await client.query(
      `UPDATE public.profiles SET preferred_language = $1 WHERE id = $2`,
      [preferredLanguage, user.id]
    );
    await client.query(
      `INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, metadata_json)
       VALUES ($1, 'LANGUAGE_UPDATED', 'PROFILE', $1::text, $2::jsonb)`,
      [user.id, JSON.stringify({ preferredLanguage })]
    );
  });

  const res = NextResponse.json({ ok: true, preferredLanguage });
  res.cookies.set(LANG_COOKIE_NAME, preferredLanguage, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}

// DPDP Act 2023 Right to Erasure Cascade
export async function DELETE() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  await withTransaction(async (client) => {
    await client.query(
      `INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, metadata_json)
       VALUES (NULL, 'DPDP_RIGHT_TO_ERASURE', 'PROFILE', $1, $2::jsonb)`,
      [
        user.id,
        JSON.stringify({
          erasedAt: new Date().toISOString(),
          residency: user.dataResidencyRegion,
        }),
      ]
    );
    await client.query(`DELETE FROM public.profiles WHERE id = $1`, [user.id]);
  });

  await clearSessionCookie();
  return NextResponse.json({ ok: true, erased: true });
}
