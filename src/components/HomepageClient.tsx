"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  Coins,
  FileCheck2,
  HelpCircle,
  Landmark,
  MessageSquareText,
  Scale,
  UserCheck,
} from "lucide-react";
import { PERSONA_META, type PersonaCode } from "@/config/brand";

const SAMPLE_PROMPTS = [
  {
    label: "Rejected Insurance / Warranty",
    query: "My health insurance claim of Rs 2,40,000 was rejected 5 months ago, how can I file a consumer complaint?",
  },
  {
    label: "Older Criminal Case",
    query: "An offence happened before July 2024 but the FIR was registered later, which criminal law applies?",
  },
  {
    label: "Commercial Court Deadline",
    query: "We received a commercial court summons and need to track our written statement filing deadline.",
  },
  {
    label: "GST or Income Tax Notice",
    query: "My client received a GST notice without an identification number (DIN) and needs a structured reply.",
  },
  {
    label: "NGO / Company Compliance",
    query: "We need to check our NGO foreign grant administrative spending limit and annual FCRA return.",
  },
  {
    label: "Ask an Unusual Question",
    query: "Autonomous drone airspace customs duty valuation in a special economic zone",
  },
];

const PERSONA_ORDER: PersonaCode[] = ["CITIZEN", "SOLO_ADVOCATE", "LAW_FIRM", "CA", "CS"];

function PersonaIcon({ code }: { code: PersonaCode }) {
  switch (code) {
    case "CITIZEN":
      return <UserCheck className="h-4 w-4" />;
    case "SOLO_ADVOCATE":
      return <Scale className="h-4 w-4" />;
    case "LAW_FIRM":
      return <Landmark className="h-4 w-4" />;
    case "CA":
      return <Calculator className="h-4 w-4" />;
    case "CS":
      return <Building2 className="h-4 w-4" />;
  }
}

export function QuickIntentTester({
  isLoggedIn,
  referralCode,
}: {
  isLoggedIn: boolean;
  referralCode?: string;
}) {
  const [query, setQuery] = useState(SAMPLE_PROMPTS[0].query);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    customerSegment: PersonaCode;
    isGap: boolean;
    previewSummary: string;
  } | null>(null);

  async function handleRun(textOverride?: string) {
    const q = (textOverride ?? query).trim();
    if (!q) return;
    setLoading(true);
    try {
      const res = await fetch("/api/intent-gap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, notifyUser: true }),
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
      }
    } finally {
      setLoading(false);
    }
  }

  const refSuffix = referralCode ? `&ref=${encodeURIComponent(referralCode)}` : "";

  return (
    <div className="rounded-2xl border border-[#e2ddd2] bg-white p-5 sm:p-6 shadow-md">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0e7c7b] pb-3 border-b border-[#f0ece3]">
        <MessageSquareText className="h-4 w-4" />
        What do you need help with today?
      </div>

      <p className="mt-2.5 text-xs text-[#526075]">
        Pick a common situation or type your own question to see how we guide you:
      </p>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {SAMPLE_PROMPTS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              setQuery(item.query);
              void handleRun(item.query);
            }}
            className="rounded-full border border-[#e2ddd2] bg-[#faf8f4] px-2.5 py-1 text-[11px] font-medium text-[#172030] hover:border-[#0e7c7b] hover:bg-[#e6f4f3] transition-colors"
          >
            {item.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleRun();
        }}
        className="mt-3 flex flex-col sm:flex-row gap-2"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Describe your dispute, notice, or compliance need..."
          className="flex-1 rounded-xl border border-[#d6d0c4] bg-[#faf8f4] px-4 py-2.5 text-sm text-[#172030] outline-none focus:border-[#0b1b34] focus:bg-white"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b1b34] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142a4d] disabled:opacity-60"
        >
          {loading ? "Checking..." : "Show How We Help"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {result && (
        <div
          className={`mt-4 rounded-xl border p-4 text-sm ${
            result.isGap
              ? "border-amber-300 bg-amber-50/70"
              : "border-emerald-200 bg-emerald-50/60"
          }`}
        >
          <div className="flex items-center gap-2 font-semibold text-[#0b1b34]">
            {result.isGap ? (
              <HelpCircle className="h-4 w-4 text-amber-600 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
            )}
            <span>
              {result.isGap
                ? "New Topic Logged for Our Specialists"
                : `Recommended Suite: ${PERSONA_META[result.customerSegment].label}`}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#172030]">{result.previewSummary}</p>

          {!result.isGap && (
            <div className="mt-3 flex flex-wrap items-center gap-4 pt-1">
              <Link
                href={`/services/${PERSONA_META[result.customerSegment].slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b1b34] hover:underline"
              >
                See Exact Service Details
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={
                  isLoggedIn
                    ? `/workspace?persona=${result.customerSegment}`
                    : `/register?persona=${result.customerSegment}${refSuffix}`
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0e7c7b] hover:underline"
              >
                {isLoggedIn ? "Open Tool Now" : "Try Free (100 Starter Credits)"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function PersonaShowcase({
  isLoggedIn,
  referralCode,
}: {
  isLoggedIn: boolean;
  referralCode?: string;
}) {
  const [selected, setSelected] = useState<PersonaCode>("CITIZEN");
  const active = PERSONA_META[selected];
  const refSuffix = referralCode ? `&ref=${encodeURIComponent(referralCode)}` : "";

  return (
    <div className="rounded-2xl border border-[#e2ddd2] bg-white shadow-sm overflow-hidden">
      <div className="flex flex-wrap border-b border-[#e2ddd2] bg-[#faf8f4]">
        {PERSONA_ORDER.map((code) => {
          const item = PERSONA_META[code];
          const isCurrent = selected === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setSelected(code)}
              className={`flex-1 min-w-[160px] flex items-center justify-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                isCurrent
                  ? "border-[#0b1b34] bg-white text-[#0b1b34]"
                  : "border-transparent text-[#526075] hover:text-[#0b1b34] hover:bg-white/60"
              }`}
            >
              <PersonaIcon code={code} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 p-6 md:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#e6f4f3] px-3 py-1 text-xs font-semibold text-[#0e7c7b]">
            {active.audience}
          </div>
          <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#0b1b34]">
            {active.homepageHeadline}
          </h3>
          <p className="text-sm sm:text-base leading-relaxed text-[#526075]">
            {active.homepageSummary}
          </p>

          <ul className="space-y-2 pt-1">
            {active.homepageHighlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2 text-sm text-[#172030]">
                <CheckCircle2 className="h-4 w-4 text-[#0e7c7b] shrink-0 mt-0.5" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <Link
              href={`/services/${active.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0e7c7b] hover:underline"
            >
              Explore all {active.shortLabel} tools & legal details under the hood
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-4">
          <div className="space-y-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0e7c7b] mb-2">
                Free After Sign-Up (0 Credits)
              </div>
              <ul className="space-y-1.5">
                {active.freeTools.map((tool) => (
                  <li key={tool} className="flex items-start gap-2 text-xs font-medium text-[#172030]">
                    <CheckCircle2 className="h-4 w-4 text-[#0e7c7b] shrink-0 mt-0.5" />
                    <span>{tool}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[#d7b25f]/70 bg-[#f6eedb]/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8a6518]">
                  Full Deliverable Pack
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#0b1b34] tabular-nums">
                  <Coins className="h-3 w-3 text-[#b88a2e]" />
                  {active.paidService.credits} Credits
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#0b1b34]">
                <FileCheck2 className="h-4 w-4 text-[#b88a2e] shrink-0" />
                {active.paidService.title}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Link
              href={
                isLoggedIn
                  ? `/workspace?persona=${selected}`
                  : `/register?persona=${selected}${refSuffix}`
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b1b34] px-4 py-3 text-sm font-semibold text-white hover:bg-[#142a4d] transition-colors"
            >
              {isLoggedIn
                ? `Open ${active.shortLabel} Workspace`
                : `Get Started Free (100 Credits)`}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/services/${active.slug}`}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#d6d0c4] bg-white px-4 py-2 text-xs font-semibold text-[#0b1b34] hover:bg-[#f2efe8]"
            >
              See Detailed Breakdown
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
