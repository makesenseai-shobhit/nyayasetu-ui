import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getPool, isDatabaseConfigured } from "@/lib/db";
import { classifyIntentDeterministic } from "@/lib/deterministic-engines";

export async function POST(req: Request) {
  let body: { query?: string; customerSegment?: string; notifyUser?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const query = body.query?.trim() ?? "";
  if (query.length < 3) {
    return NextResponse.json({ error: "Please enter a query of at least 3 characters." }, { status: 400 });
  }

  const classification = classifyIntentDeterministic(query);
  const user = await getSessionUser();
  let loggedId: string | null = null;

  if (classification.isGap && isDatabaseConfigured()) {
    try {
      const pool = getPool();
      const res = await pool.query<{ id: string }>(
        `INSERT INTO public.intent_gap_events (
          user_id, customer_segment, sanitized_query_summary,
          top_detected_intent, confidence_score, threshold_applied,
          gap_type, notify_user, review_status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'LOGGED')
        RETURNING id`,
        [
          user?.id ?? null,
          body.customerSegment || classification.customerSegment,
          classification.sanitizedSummary,
          classification.detectedIntent,
          classification.confidence,
          classification.threshold,
          classification.gapType,
          Boolean(body.notifyUser),
        ]
      );
      loggedId = res.rows[0]?.id ?? null;
    } catch {
      // Allow graceful UI preview even if migrations have not been run yet
    }
  }

  return NextResponse.json({
    ...classification,
    flywheelEventId: loggedId,
    flywheelAction: classification.isGap
      ? "QUEUED_FOR_BUILD_TIME_DEEP_AGENT_AND_HUMAN_REVIEW"
      : "DETERMINISTIC_MODULE_READY",
  });
}
