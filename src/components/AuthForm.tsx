"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Coins, Lock, ShieldCheck } from "lucide-react";
import {
  BRAND_CONFIG,
  PERSONA_META,
  SUPPORTED_LANGUAGES,
  type PersonaCode,
} from "@/config/brand";

export function AuthForm({
  mode,
  initialPersona = "CITIZEN",
  initialLanguage = "en",
  initialReferralCode = "",
  initialServiceCode = "",
}: {
  mode: "register" | "login";
  initialPersona?: PersonaCode;
  initialLanguage?: string;
  initialReferralCode?: string;
  initialServiceCode?: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [personaCode, setPersonaCode] = useState<PersonaCode>(initialPersona);
  const [preferredLanguage, setPreferredLanguage] = useState(initialLanguage);
  const [referralCode, setReferralCode] = useState(initialReferralCode);
  const [dpdpConsent, setDpdpConsent] = useState(true);
  const [zeroTrainingAck, setZeroTrainingAck] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? {
              fullName,
              email,
              password,
              personaCode,
              preferredLanguage,
              referralCode: referralCode.trim() || undefined,
              sharedServiceCode: initialServiceCode || undefined,
              dpdpConsent,
              zeroTrainingAcknowledged: zeroTrainingAck,
            }
          : {
              email,
              password,
              referralCode: referralCode.trim() || undefined,
              sharedServiceCode: initialServiceCode || undefined,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }

      router.push(`/workspace?persona=${personaCode}`);
      router.refresh();
    } catch {
      setError("Network error while reaching authentication endpoint.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-lg rounded-2xl border border-[#e2ddd2] bg-white p-6 sm:p-8 shadow-md">
      <div className="mb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f6eedb] px-3 py-1 text-xs font-semibold text-[#8a6518]">
          <Coins className="h-3.5 w-3.5" />
          {mode === "register"
            ? `Includes ${BRAND_CONFIG.credits.signupWelcomeCredits} Starter Credits`
            : "Freemium & Credit-Gated Services"}
        </div>
        <h1 className="mt-3 font-serif-display text-3xl font-semibold text-[#0b1b34]">
          {mode === "register" ? "Create your free account" : "Sign in to your workspace"}
        </h1>
        <p className="mt-1.5 text-sm text-[#526075]">
          {mode === "register"
            ? "Registration unlocks all Layer 1 searches, free deterministic calculators, and starter credits for paid filing/compliance packs."
            : "Access your deterministic workbenches, credit ledger, and bitemporal history."}
        </p>
      </div>

      {referralCode && (
        <div className="mb-5 rounded-xl border border-[#0e7c7b]/40 bg-[#e6f4f3] p-3.5 text-xs text-[#0b1b34]">
          <strong>Shared Service / Referral Link Active:</strong>{" "}
          <span className="font-mono font-bold">{referralCode.toUpperCase()}</span>.{" "}
          {mode === "register"
            ? `Registering awards +${BRAND_CONFIG.credits.referralLoginBonusCredits} credits to your inviter and +${BRAND_CONFIG.credits.invitedServiceLoginBonus} bonus credits to you.`
            : `Logging in via this service link awards +${BRAND_CONFIG.credits.referralLoginBonusCredits} credits to the sharer (once per unique account).`}
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <>
            <div>
              <label className="block text-xs font-semibold text-[#172030] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Priya Sharma"
                className="w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1b34] focus:bg-white"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#172030] mb-1">
                  Customer Segment / Role
                </label>
                <select
                  value={personaCode}
                  onChange={(e) => setPersonaCode(e.target.value as PersonaCode)}
                  className="w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2.5 text-sm outline-none focus:border-[#0b1b34] focus:bg-white"
                >
                  {(Object.keys(PERSONA_META) as PersonaCode[]).map((code) => (
                    <option key={code} value={code}>
                      {PERSONA_META[code].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172030] mb-1">
                  Preferred Language
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2.5 text-sm outline-none focus:border-[#0b1b34] focus:bg-white"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#172030] mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1b34] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#172030] mb-1">
            Password {mode === "register" && "(min 8 characters)"}
          </label>
          <input
            type="password"
            required
            minLength={mode === "register" ? 8 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1b34] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#172030] mb-1">
            Referral / Service Invite Code (Optional)
          </label>
          <input
            type="text"
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
            placeholder="e.g., PRIY-A1B2C3"
            className="w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3.5 py-2 text-sm font-mono uppercase outline-none focus:border-[#0b1b34] focus:bg-white"
          />
        </div>

        {mode === "register" && (
          <div className="space-y-2.5 rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0b1b34]">
              <ShieldCheck className="h-4 w-4 text-[#0e7c7b]" />
              Privacy & Data Consent (DPDP Act, 2023)
            </div>
            <label className="flex items-start gap-2.5 text-xs text-[#526075] cursor-pointer">
              <input
                type="checkbox"
                checked={dpdpConsent}
                onChange={(e) => setDpdpConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300"
              />
              <span>
                I consent to processing my account and case inputs securely within{" "}
                <strong>{BRAND_CONFIG.dataResidencyRegion}</strong> (v
                {BRAND_CONFIG.dpdpConsentVersion}), with 1-click download and deletion rights
                anytime.
              </span>
            </label>
            <label className="flex items-start gap-2.5 text-xs text-[#526075] cursor-pointer">
              <input
                type="checkbox"
                checked={zeroTrainingAck}
                onChange={(e) => setZeroTrainingAck(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300"
              />
              <span>
                I understand my private details are <strong>never used to train AI models</strong>,
                and guidance provided is informational (not formal legal representation).
              </span>
            </label>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b1b34] px-4 py-3 text-sm font-semibold text-white hover:bg-[#142a4d] disabled:opacity-60"
        >
          <Lock className="h-4 w-4" />
          {loading
            ? mode === "register"
              ? "Creating account & crediting wallet..."
              : "Signing in..."
            : mode === "register"
            ? `Create Account & Claim ${BRAND_CONFIG.credits.signupWelcomeCredits} Credits`
            : "Sign In"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-5 border-t border-[#e2ddd2] pt-4 text-center text-xs text-[#526075]">
        {mode === "register" ? (
          <>
            Already have an account?{" "}
            <Link
              href={referralCode ? `/login?ref=${encodeURIComponent(referralCode)}` : "/login"}
              className="font-semibold text-[#0e7c7b] hover:underline"
            >
              Sign in here
            </Link>
          </>
        ) : (
          <>
            New to {BRAND_CONFIG.name}?{" "}
            <Link
              href={referralCode ? `/register?ref=${encodeURIComponent(referralCode)}` : "/register"}
              className="font-semibold text-[#0e7c7b] hover:underline"
            >
              Register free for {BRAND_CONFIG.credits.signupWelcomeCredits} starter credits
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
