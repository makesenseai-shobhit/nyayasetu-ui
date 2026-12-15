import { NextResponse } from "next/server";
import { isSupportedLanguage } from "@/config/i18n";
import { getSessionUser } from "@/lib/auth";
import { getPool, isDatabaseConfigured } from "@/lib/db";
import { LANG_COOKIE_NAME } from "@/lib/language";

export async function POST(req: Request) {
  let body: { language?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const language = body.language?.trim() ?? "";
  if (!isSupportedLanguage(language)) {
    return NextResponse.json({ error: "Unsupported language code." }, { status: 400 });
  }

  const user = await getSessionUser();
  if (user && isDatabaseConfigured()) {
    const pool = getPool();
    await pool.query(
      `UPDATE public.profiles SET preferred_language = $1 WHERE id = $2`,
      [language, user.id]
    );
    await pool.query(
      `INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, metadata_json)
       VALUES ($1, 'LANGUAGE_UPDATED', 'PROFILE', $1::text, $2::jsonb)`,
      [user.id, JSON.stringify({ preferredLanguage: language })]
    );
  }

  const res = NextResponse.json({ ok: true, language });
  res.cookies.set(LANG_COOKIE_NAME, language, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
