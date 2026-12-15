import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Coins, FileCheck2 } from "lucide-react";
import { BRAND_CONFIG, getPersonaBySlug } from "@/config/brand";
import { getSessionUser } from "@/lib/auth";
import { checkDbHealth } from "@/lib/db";
import { getPreferredLanguage } from "@/lib/language";
import { Navbar } from "@/components/Navbar";

export const dynamic = "force-dynamic";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const matched = getPersonaBySlug(slug);
  if (!matched) {
    notFound();
  }

  const { code, detail } = matched;
  const [user, dbHealth] = await Promise.all([getSessionUser(), checkDbHealth()]);
  const lang = await getPreferredLanguage(user);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4]">
      <Navbar
        user={user}
        initialLang={lang}
        dbConnected={dbHealth.connected && dbHealth.schemaReady}
        dbMode={dbHealth.mode}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 space-y-10">
        <div>
          <Link
            href="/#personas"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0e7c7b] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Overview
          </Link>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#e6f4f3] px-3 py-1 text-xs font-semibold text-[#0e7c7b]">
            {detail.audience}
          </div>
          <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-[#0b1b34]">
            {detail.label} — Detailed Capabilities & Under-the-Hood Services
          </h1>
          <p className="mt-3 max-w-3xl text-sm sm:text-base leading-relaxed text-[#526075]">
            {detail.drilldownIntro}
          </p>
        </div>

        {/* Detailed Modules */}
        <section className="space-y-4">
          <h2 className="font-serif-display text-2xl font-semibold text-[#0b1b34]">
            What We Provide Under the Hood
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {detail.underTheHoodModules.map((mod) => (
              <div
                key={mod.title}
                className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm space-y-3"
              >
                <h3 className="font-semibold text-base text-[#0b1b34]">{mod.title}</h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#526075]">{mod.detail}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {mod.statutesOrPortals.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 rounded-md border border-[#e2ddd2] bg-[#faf8f4] px-2.5 py-0.5 text-[11px] font-medium text-[#172030]"
                    >
                      <BookOpen className="h-3 w-3 text-[#b88a2e]" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Free vs Paid Credits Breakdown */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#0e7c7b]">
              Free After Sign-Up (0 Credits)
            </div>
            <h3 className="font-serif-display text-xl font-semibold text-[#0b1b34]">
              Included Calculators & Checks
            </h3>
            <ul className="space-y-2 pt-1">
              {detail.freeTools.map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm text-[#172030]">
                  <CheckCircle2 className="h-4 w-4 text-[#0e7c7b] shrink-0 mt-0.5" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#d7b25f] bg-[#f6eedb]/70 p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8a6518]">
                  Paid Deliverable Pack
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0b1b34] tabular-nums">
                  <Coins className="h-3.5 w-3.5 text-[#b88a2e]" />
                  {detail.paidService.credits} Credits
                </span>
              </div>
              <h3 className="font-serif-display text-xl font-semibold text-[#0b1b34] flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-[#b88a2e]" />
                {detail.paidService.title}
              </h3>
              <ul className="space-y-1.5">
                {detail.paidService.includes.map((inc) => (
                  <li key={inc} className="flex items-start gap-2 text-xs sm:text-sm text-[#172030]">
                    <CheckCircle2 className="h-4 w-4 text-[#b88a2e] shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={user ? `/workspace?persona=${code}` : `/register?persona=${code}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b1b34] px-5 py-3 text-sm font-semibold text-white hover:bg-[#142a4d]"
            >
              {user
                ? `Open ${detail.shortLabel} Workbench`
                : `Register Free (${BRAND_CONFIG.credits.signupWelcomeCredits} Credits) & Try`}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
