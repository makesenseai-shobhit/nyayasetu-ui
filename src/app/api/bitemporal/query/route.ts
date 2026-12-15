import { NextResponse } from "next/server";
import { getPool, isDatabaseConfigured } from "@/lib/db";

function normalizeSystemAt(raw: string | null): string | null {
  if (!raw) return new Date().toISOString();
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed}T23:59:59.999Z`;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
}

export async function GET(req: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "PostgreSQL not configured. Set DATABASE_URL in .env.local." },
      { status: 503 }
    );
  }

  const url = new URL(req.url);
  const validAt = url.searchParams.get("validAt") || "2024-06-15";
  const systemAt = normalizeSystemAt(url.searchParams.get("systemAt"));
  const sectionKey = url.searchParams.get("sectionKey") || "ALL";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(validAt)) {
    return NextResponse.json({ error: "validAt must be YYYY-MM-DD." }, { status: 400 });
  }
  if (!systemAt) {
    return NextResponse.json(
      { error: "systemAt must be a valid YYYY-MM-DD date or ISO-8601 timestamp." },
      { status: 400 }
    );
  }

  const pool = getPool();
  const [statutes, cases, rateSchedules] = await Promise.all([
    pool.query(
      `SELECT version_id, section_key, statute_code, section_number, title,
              applicability_anchor, effective_period::text AS effective_period,
              system_period::text AS system_period, retrospective_flag,
              judicial_validity_status, body_text, plain_language_summary,
              amendment_note, source_ref_id
       FROM public.statute_versions_bt
       WHERE effective_period @> $1::date
         AND system_period @> $2::timestamptz
         AND ($3 = 'ALL' OR section_key = $3)
       ORDER BY section_key, version_id DESC`,
      [validAt, systemAt, sectionKey]
    ),
    pool.query(
      `SELECT history_id, canonical_case_id, forum_type, case_title,
              valid_from, valid_to, is_current, procedural_stage,
              precedent_treatment, summary_note, source_ref_id
       FROM public.case_state_history_scd2
       WHERE valid_from <= $1::date
         AND (valid_to IS NULL OR valid_to > $1::date)
       ORDER BY valid_from DESC`,
      [validAt]
    ),
    pool.query(
      `SELECT id, schedule_domain, rule_code,
              effective_period::text AS effective_period,
              system_period::text AS system_period,
              parameters_json, source_ref_id
       FROM public.rate_schedules_scd2
       WHERE effective_period @> $1::date
         AND system_period @> $2::timestamptz
       ORDER BY schedule_domain, id ASC`,
      [validAt, systemAt]
    ),
  ]);

  return NextResponse.json({
    validAt,
    systemAt,
    statuteCount: statutes.rows.length,
    statutes: statutes.rows,
    caseCount: cases.rows.length,
    cases: cases.rows,
    rateScheduleCount: rateSchedules.rows.length,
    rateSchedules: rateSchedules.rows,
  });
}
