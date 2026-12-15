import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Clock,
  Coins,
  FileCheck2,
  Lock,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { getUiCopy } from "@/config/i18n";
import { getSessionUser } from "@/lib/auth";
import { getPreferredLanguage } from "@/lib/language";
import { Navbar } from "@/components/Navbar";
import { PersonaShowcase, QuickIntentTester } from "@/components/HomepageClient";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const params = await searchParams;
  const referralCode = params.ref?.trim().toUpperCase();
  const user = await getSessionUser();
  const lang = await getPreferredLanguage(user);
  const copy = getUiCopy(lang);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4]">
      <Navbar user={user} initialLang={lang} />

      <main className="flex-1">
        {/* Referral Invitation Banner */}
        {referralCode && !user && (
          <div className="border-b border-[#d7b25f] bg-[#f6eedb] px-4 py-2.5 text-center text-xs sm:text-sm text-[#0b1b34]">
            You were invited via service link{" "}
            <span className="font-mono font-bold">{referralCode}</span>.{" "}
            <Link
              href={`/register?ref=${encodeURIComponent(referralCode)}`}
              className="font-semibold underline text-[#0e7c7b]"
            >
              Create a free account
            </Link>{" "}
            to claim{" "}
            <strong>
              {BRAND_CONFIG.credits.signupWelcomeCredits +
                BRAND_CONFIG.credits.invitedServiceLoginBonus}{" "}
              credits
            </strong>{" "}
            and reward your inviter with{" "}
            <strong>+{BRAND_CONFIG.credits.referralLoginBonusCredits} credits</strong>.
          </div>
        )}

        {/* Hero Section: About Us & What We Do */}
        <section
          id="about"
          className="relative overflow-hidden border-b border-[#e2ddd2] bg-gradient-to-b from-[#ffffff] to-[#faf8f4] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d7b25f] bg-[#f6eedb]/80 px-3.5 py-1 text-xs font-semibold text-[#7a5813]">
                <Scale className="h-3.5 w-3.5" />
                {copy.hero.badge}
              </div>

              <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#0b1b34] leading-[1.12]">
                Clear legal & tax help for{" "}
                <span className="text-[#0e7c7b]">every citizen</span>—and faster workflows for{" "}
                <span className="underline decoration-[#b88a2e] decoration-2 underline-offset-4">
                  every practitioner
                </span>
                .
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#526075] max-w-2xl">
                <strong className="text-[#0b1b34]">Who we are & what we do:</strong>{" "}
                {BRAND_CONFIG.name} turns complicated laws, court rules, tax notices, and company
                compliance into clear, step-by-step action. Whether you are a consumer fighting an
                unfair rejection, a lawyer managing court dates, a CA replying to tax notices, or a
                CS tracking corporate filings—you get reliable answers and ready-to-use paperwork.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {user ? (
                  <Link
                    href="/workspace"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0b1b34] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#142a4d]"
                  >
                    {copy.hero.ctaWorkspace} ({user.creditBalance} {copy.nav.creditsLabel})
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href={
                        referralCode
                          ? `/register?ref=${encodeURIComponent(referralCode)}`
                          : "/register"
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0b1b34] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#142a4d]"
                    >
                      {copy.hero.ctaRegister} — {BRAND_CONFIG.credits.signupWelcomeCredits}{" "}
                      {copy.nav.creditsLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/#personas"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#d6d0c4] bg-white px-5 py-3.5 text-sm font-semibold text-[#0b1b34] hover:bg-[#f2efe8]"
                    >
                      {copy.hero.ctaExplore}
                    </Link>
                  </>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#e2ddd2] max-w-xl">
                <div>
                  <div className="font-serif-display text-2xl font-bold text-[#0b1b34]">
                    5 Tailored Suites
                  </div>
                  <div className="text-xs text-[#526075]">Citizens, Advocates, Firms, CAs & CSs</div>
                </div>
                <div>
                  <div className="font-serif-display text-2xl font-bold text-[#0e7c7b]">
                    Rule-Verified
                  </div>
                  <div className="text-xs text-[#526075]">Exact fees, dates & tax limits</div>
                </div>
                <div>
                  <div className="font-serif-display text-2xl font-bold text-[#b88a2e]">
                    Past & Present
                  </div>
                  <div className="text-xs text-[#526075]">Laws checked for the date it happened</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <QuickIntentTester isLoggedIn={Boolean(user)} referralCode={referralCode} />
            </div>
          </div>
        </section>

        {/* What We Do: 3 Clear Promises */}
        <section className="mx-auto max-w-7xl px-4 py-14">
          <div className="mb-8 max-w-2xl">
            <h2 className="font-serif-display text-3xl font-semibold text-[#0b1b34]">
              What {BRAND_CONFIG.name} Does for You
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#526075]">
              One connected experience built around real-world legal, tax, and compliance outcomes.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#e6f4f3] text-[#0e7c7b]">
                <BookOpenCheck className="h-5 w-5" />
              </div>
              <h3 className="font-serif-display text-xl font-semibold text-[#0b1b34]">
                1. Plain-Language Clarity
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#526075]">
                Understand which law applies, what deadlines matter, and what options you have—in
                everyday language for citizens or precise legal citations for practitioners.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#f6eedb] text-[#b88a2e]">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <h3 className="font-serif-display text-xl font-semibold text-[#0b1b34]">
                2. Ready-to-Submit Paperwork
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#526075]">
                Turn messy facts, bills, or department notices into structured consumer complaints,
                legal notices, tax notice replies, court bundles, and compliance checklists.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#e8edf5] text-[#0b1b34]">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="font-serif-display text-xl font-semibold text-[#0b1b34]">
                3. Safe Connection to Experts
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#526075]">
                Need professional help? Share your organized summary privately with verified lawyers,
                CAs, or CSs—zero ads, zero paid rankings, and you stay in control of your files.
              </p>
            </div>
          </div>
        </section>

        {/* 5 Customer Suites (Functional Overview + Drill-Down Link) */}
        <section id="personas" className="border-y border-[#e2ddd2] bg-[#f3efe6]/60 py-14">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="font-serif-display text-3xl font-semibold text-[#0b1b34]">
                  Who We Serve — Choose Your Workspace
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#526075]">
                  Each group faces very different day-to-day problems. Pick your role to see how we
                  help—and drill down anytime to inspect every exact service under the hood.
                </p>
              </div>
            </div>

            <PersonaShowcase isLoggedIn={Boolean(user)} referralCode={referralCode} />
          </div>
        </section>

        {/* Freemium & Referral Credits */}
        <section id="credits" className="mx-auto max-w-7xl px-4 py-14">
          <div className="rounded-3xl border border-[#0b1b34] bg-[#0b1b34] p-8 sm:p-10 text-white shadow-lg">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#d7b25f]">
                  <Coins className="h-3.5 w-3.5" />
                  Free to Start · Earn Credits by Sharing
                </div>
                <h2 className="font-serif-display text-3xl font-semibold leading-tight">
                  Start free on sign-up, and earn credits whenever someone logs into our services
                  with your link.
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#cbd5e1]">
                  Register once to unlock all free eligibility checks and calculators. When a friend,
                  client, or colleague registers or signs in through your personal service link,
                  your credit wallet grows automatically—so you can generate full filing packets and
                  compliance packs without paying out of pocket.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href={user ? "/workspace?tab=credits" : "/register"}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#d7b25f] px-5 py-3 text-sm font-bold text-[#0b1b34] hover:bg-[#e4c377]"
                  >
                    {user
                      ? "Open Wallet & Copy Share Link"
                      : `Register & Claim ${BRAND_CONFIG.credits.signupWelcomeCredits} Free Credits`}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 grid gap-3">
                <div className="rounded-xl border border-white/15 bg-white/5 p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">1. Create Free Account</div>
                    <div className="text-xs text-[#cbd5e1]">
                      Unlocks all free checks & calculators immediately
                    </div>
                  </div>
                  <span className="rounded-lg bg-[#0e7c7b] px-3 py-1 text-xs font-bold tabular-nums">
                    +{BRAND_CONFIG.credits.signupWelcomeCredits} Credits
                  </span>
                </div>

                <div className="rounded-xl border border-white/15 bg-white/5 p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">2. Someone Logs In via Your Link</div>
                    <div className="text-xs text-[#cbd5e1]">
                      Credited automatically to your wallet
                    </div>
                  </div>
                  <span className="rounded-lg bg-[#d7b25f] text-[#0b1b34] px-3 py-1 text-xs font-bold tabular-nums">
                    +{BRAND_CONFIG.credits.referralLoginBonusCredits} Credits
                  </span>
                </div>

                <div className="rounded-xl border border-white/15 bg-white/5 p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">3. Unlock Full Deliverable Packs</div>
                    <div className="text-xs text-[#cbd5e1]">
                      Filing packets, notice replies, court bundles & returns
                    </div>
                  </div>
                  <span className="rounded-lg bg-white/15 px-3 py-1 text-xs font-semibold tabular-nums">
                    15–30 Cr
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* User-Facing NFR Guarantees (Zero Tech Jargon) */}
        <section id="trust" className="border-t border-[#e2ddd2] bg-white py-14">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-8 max-w-2xl">
              <h2 className="font-serif-display text-3xl font-semibold text-[#0b1b34]">
                Built for Trust, Privacy & Real-World Accuracy
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#526075]">
                In legal and tax matters, speed without accuracy is dangerous. These guarantees are
                built into every step of your experience.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-2">
                <Scale className="h-5 w-5 text-[#0e7c7b]" />
                <h3 className="font-semibold text-[#0b1b34]">No Guesswork on Numbers</h3>
                <p className="text-xs leading-relaxed text-[#526075]">
                  Court fees, time limits, appeal deposits, and compliance caps are calculated by
                  verified statutory rules—not AI guesswork.
                </p>
              </div>

              <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-2">
                <Clock className="h-5 w-5 text-[#b88a2e]" />
                <h3 className="font-semibold text-[#0b1b34]">Right Law for Past & Present</h3>
                <p className="text-xs leading-relaxed text-[#526075]">
                  Whether an incident or tax year was yesterday or five years ago, we check the
                  version of the law that actually applied at that time.
                </p>
              </div>

              <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-2">
                <ShieldCheck className="h-5 w-5 text-[#0b1b34]" />
                <h3 className="font-semibold text-[#0b1b34]">Your Data Stays Yours</h3>
                <p className="text-xs leading-relaxed text-[#526075]">
                  Stored securely in India and never used to train AI models. Download or delete your
                  account data anytime in one click.
                </p>
              </div>

              <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-2">
                <Sparkles className="h-5 w-5 text-[#0e7c7b]" />
                <h3 className="font-semibold text-[#0b1b34]">Always Improving</h3>
                <p className="text-xs leading-relaxed text-[#526075]">
                  If you ask something we don&apos;t support yet, our team gets notified to review
                  the rules and add it quickly—with zero spam or ads.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-[#e2ddd2] bg-[#faf8f4] px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#526075]">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#0b1b34]" />
                <span>
                  <strong className="text-[#0b1b34]">Strict Professional Ethics:</strong> No paid
                  lawyer/CA rankings, no fake star ratings, and private files are shared only when
                  you choose.
                </span>
              </div>
              <Link href="/register" className="font-semibold text-[#0e7c7b] hover:underline">
                Create your free account →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e2ddd2] bg-[#faf8f4] py-8 px-4 text-xs text-[#526075]">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4">
          <div>
            <strong className="text-[#0b1b34]">{BRAND_CONFIG.name}</strong> · Plain-language legal
            self-help and practitioner intelligence. Informational guidance is not a substitute for
            licensed legal representation.
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/services/citizen" className="hover:text-[#0b1b34]">
              Citizens
            </Link>
            <Link href="/services/advocate" className="hover:text-[#0b1b34]">
              Advocates
            </Link>
            <Link href="/services/law-firm" className="hover:text-[#0b1b34]">
              Law Firms
            </Link>
            <Link href="/services/ca" className="hover:text-[#0b1b34]">
              CAs
            </Link>
            <Link href="/services/cs" className="hover:text-[#0b1b34]">
              CSs
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
