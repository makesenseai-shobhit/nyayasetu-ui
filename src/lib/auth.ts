import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getPool, isDatabaseConfigured } from "@/lib/db";
import type { PersonaCode } from "@/config/brand";

const COOKIE_NAME = "nyayasetu_session";

function getSessionSecret(): string {
  return (
    process.env.AUTH_SESSION_SECRET ||
    "poc-dev-only-secret-change-before-production-deployment-2026"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): { uid: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: string;
      exp?: number;
    };
    if (!parsed.uid || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return { uid: parsed.uid };
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string): Promise<void> {
  const token = signSessionToken(userId);
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  personaCode: PersonaCode;
  preferredLanguage: string;
  referralCode: string;
  creditBalance: number;
  dpdpConsentVersion: string;
  dpdpConsentedAt: string;
  zeroTrainingOptOut: boolean;
  dataResidencyRegion: string;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (!isDatabaseConfigured()) return null;
  const jar = await cookies();
  const raw = jar.get(COOKIE_NAME)?.value;
  if (!raw) return null;

  const verified = verifySessionToken(raw);
  if (!verified) return null;

  try {
    const pool = getPool();
    const res = await pool.query<{
      id: string;
      email: string;
      full_name: string;
      persona_code: PersonaCode;
      preferred_language: string;
      referral_code: string;
      credit_balance: number;
      dpdp_consent_version: string;
      dpdp_consented_at: Date;
      zero_training_opt_out: boolean;
      data_residency_region: string;
    }>(
      `SELECT id, email, full_name, persona_code, preferred_language,
              referral_code, credit_balance, dpdp_consent_version,
              dpdp_consented_at, zero_training_opt_out, data_residency_region
       FROM public.profiles
       WHERE id = $1`,
      [verified.uid]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      fullName: row.full_name,
      personaCode: row.persona_code,
      preferredLanguage: row.preferred_language,
      referralCode: row.referral_code,
      creditBalance: row.credit_balance,
      dpdpConsentVersion: row.dpdp_consent_version,
      dpdpConsentedAt: row.dpdp_consented_at.toISOString(),
      zeroTrainingOptOut: row.zero_training_opt_out,
      dataResidencyRegion: row.data_residency_region,
    };
  } catch {
    return null;
  }
}

export function generateReferralCode(fullName: string): string {
  const prefix =
    fullName
      .replace(/[^a-zA-Z]/g, "")
      .slice(0, 4)
      .toUpperCase() || "USER";
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${rand}`;
}
