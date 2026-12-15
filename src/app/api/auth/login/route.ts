import { NextResponse } from "next/server";
import { isDatabaseConfigured, withTransaction } from "@/lib/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { awardReferralCreditIfEligible } from "@/lib/credits";
import { LANG_COOKIE_NAME } from "@/lib/language";

export async function POST(req: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "PostgreSQL is not configured yet. Set DATABASE_URL in .env.local and run `npm run db:migrate`." },
      { status: 503 }
    );
  }

  let body: {
    email?: string;
    password?: string;
    referralCode?: string;
    sharedServiceCode?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  try {
    const result = await withTransaction(async (client) => {
      const res = await client.query<{
        id: string;
        password_hash: string;
        full_name: string;
        preferred_language: string;
      }>(
        `SELECT p.id, p.full_name, p.preferred_language, c.password_hash
         FROM public.profiles AS p
         JOIN public.local_auth_credentials AS c ON c.user_id = p.id
         WHERE p.email = $1`,
        [email]
      );
      const row = res.rows[0];
      if (!row || !verifyPassword(password, row.password_hash)) {
        throw new Error("INVALID_CREDENTIALS");
      }

      await client.query(
        `UPDATE public.local_auth_credentials SET last_login_at = NOW() WHERE user_id = $1`,
        [row.id]
      );

      // Award service-link login bonus to the sharer if logging in via someone's service/referral link
      const referralBonus = await awardReferralCreditIfEligible(client, {
        referralCode: body.referralCode,
        invitedUserId: row.id,
        eventType: "SERVICE_LOGIN_VIA_LINK",
        serviceCode: body.sharedServiceCode ?? null,
      });

      await client.query(
        `INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, metadata_json)
         VALUES ($1, 'USER_LOGIN', 'PROFILE', $1::text, $2::jsonb)`,
        [
          row.id,
          JSON.stringify({
            viaReferralCode: body.referralCode ?? null,
            referrerAwarded: referralBonus.awardedToReferrer,
          }),
        ]
      );

      return {
        userId: row.id,
        preferredLanguage: row.preferred_language,
        referrerAwarded: referralBonus.awardedToReferrer,
      };
    });

    await setSessionCookie(result.userId);
    const res = NextResponse.json({ ok: true, referrerAwarded: result.referrerAwarded });
    res.cookies.set(LANG_COOKIE_NAME, result.preferredLanguage || "en", {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
    });
    return res;
  } catch (err) {
    if (err instanceof Error && err.message === "INVALID_CREDENTIALS") {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sign-in failed." },
      { status: 500 }
    );
  }
}
