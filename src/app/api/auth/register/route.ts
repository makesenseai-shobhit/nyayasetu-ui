import { NextResponse } from "next/server";
import { BRAND_CONFIG, type PersonaCode } from "@/config/brand";
import { isDatabaseConfigured, withTransaction } from "@/lib/db";
import { generateReferralCode, hashPassword, setSessionCookie } from "@/lib/auth";
import { applyCreditDelta, awardReferralCreditIfEligible } from "@/lib/credits";
import { LANG_COOKIE_NAME } from "@/lib/language";

const VALID_PERSONAS = new Set<PersonaCode>([
  "LAW_FIRM",
  "SOLO_ADVOCATE",
  "CA",
  "CS",
  "CITIZEN",
]);

export async function POST(req: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "PostgreSQL is not configured yet. Set DATABASE_URL in .env.local and run `npm run db:migrate`." },
      { status: 503 }
    );
  }

  let body: {
    fullName?: string;
    email?: string;
    password?: string;
    personaCode?: PersonaCode;
    preferredLanguage?: string;
    referralCode?: string;
    sharedServiceCode?: string;
    dpdpConsent?: boolean;
    zeroTrainingAcknowledged?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const fullName = body.fullName?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const personaCode = body.personaCode ?? "CITIZEN";
  const preferredLanguage = body.preferredLanguage?.trim() || "en";

  if (fullName.length < 2) {
    return NextResponse.json({ error: "Full name is required (at least 2 characters)." }, { status: 400 });
  }
  if (!email.includes("@") || email.length < 5) {
    return NextResponse.json({ error: "Valid email address is required." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  if (!VALID_PERSONAS.has(personaCode)) {
    return NextResponse.json({ error: "Invalid persona selection." }, { status: 400 });
  }
  if (!body.dpdpConsent || !body.zeroTrainingAcknowledged) {
    return NextResponse.json(
      { error: "Explicit DPDP Act 2023 processing consent and zero-training acknowledgment are required." },
      { status: 400 }
    );
  }

  try {
    const result = await withTransaction(async (client) => {
      const existing = await client.query<{ id: string }>(
        `SELECT id FROM public.profiles WHERE email = $1`,
        [email]
      );
      if (existing.rows.length > 0) {
        throw new Error("EMAIL_EXISTS");
      }

      const cleanRef = body.referralCode?.trim().toUpperCase() || null;
      let referredById: string | null = null;
      if (cleanRef) {
        const refRow = await client.query<{ id: string }>(
          `SELECT id FROM public.profiles WHERE referral_code = $1`,
          [cleanRef]
        );
        referredById = refRow.rows[0]?.id ?? null;
      }

      const myReferralCode = generateReferralCode(fullName);
      const inserted = await client.query<{ id: string }>(
        `INSERT INTO public.profiles (
          email, full_name, persona_code, preferred_language,
          referral_code, referred_by_user_id, credit_balance,
          dpdp_consent_version, zero_training_opt_out, data_residency_region
        ) VALUES ($1, $2, $3, $4, $5, $6, 0, $7, TRUE, 'ap-south-1')
        RETURNING id`,
        [
          email,
          fullName,
          personaCode,
          preferredLanguage,
          myReferralCode,
          referredById,
          BRAND_CONFIG.dpdpConsentVersion,
        ]
      );
      const userId = inserted.rows[0].id;

      await client.query(
        `INSERT INTO public.local_auth_credentials (user_id, password_hash, last_login_at)
         VALUES ($1, $2, NOW())`,
        [userId, hashPassword(password)]
      );

      await client.query(
        `INSERT INTO public.dpdp_consents (user_id, consent_version, purpose, granted)
         VALUES
           ($1, $2, 'CORE_DETERMINISTIC_PROCESSING_AP_SOUTH_1', TRUE),
           ($1, $2, 'ZERO_FOUNDATION_MODEL_TRAINING_ISOLATION', TRUE)`,
        [userId, BRAND_CONFIG.dpdpConsentVersion]
      );

      await applyCreditDelta(client, {
        userId,
        delta: BRAND_CONFIG.credits.signupWelcomeCredits,
        txType: "SIGNUP_BONUS",
        description: "Welcome freemium starter credits upon registration",
        metadata: { personaCode },
      });

      const referralResult = await awardReferralCreditIfEligible(client, {
        referralCode: cleanRef,
        invitedUserId: userId,
        eventType: "SIGNUP_VIA_LINK",
        serviceCode: body.sharedServiceCode ?? null,
      });

      await client.query(
        `INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, metadata_json)
         VALUES ($1, 'USER_REGISTERED', 'PROFILE', $1::text, $2::jsonb)`,
        [
          userId,
          JSON.stringify({
            personaCode,
            residency: "ap-south-1",
            referredByCode: cleanRef,
            referralBonusAwarded: referralResult.awardedToReferrer,
          }),
        ]
      );

      return { userId, myReferralCode, referralResult };
    });

    await setSessionCookie(result.userId);
    const res = NextResponse.json({
      ok: true,
      userId: result.userId,
      referralCode: result.myReferralCode,
      welcomeCredits: BRAND_CONFIG.credits.signupWelcomeCredits + result.referralResult.awardedToInvited,
      referrerAwarded: result.referralResult.awardedToReferrer,
    });
    res.cookies.set(LANG_COOKIE_NAME, preferredLanguage, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
    });
    return res;
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_EXISTS") {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Registration failed." },
      { status: 500 }
    );
  }
}
