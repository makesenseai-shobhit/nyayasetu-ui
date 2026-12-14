"use client";

import Link from "next/link";
import { useState } from "react";
import { Coins, Globe, Lock, Scale, ShieldCheck } from "lucide-react";
import { BRAND_CONFIG, SUPPORTED_LANGUAGES } from "@/config/brand";
import type { SessionUser } from "@/lib/auth";

export function Navbar({
  user,
}: {
  user: SessionUser | null;
  dbConnected?: boolean;
  dbMode?: string;
}) {
  const [lang, setLang] = useState("en");

  return (
    <header className="sticky top-0 z-40 border-b border-[#e2ddd2] bg-[#faf8f4]/95 backdrop-blur">
      {/* Subtle Customer Trust Bar */}
      <div className="border-b border-[#142a4d] bg-[#0b1b34] px-4 py-1.5 text-xs text-[#e8e2d5]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#d7b25f]" />
              <span>Private & Stored in India</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#58c4c2]" />
              <span>Your Files Never Train AI</span>
            </span>
          </div>
          <div className="hidden sm:block text-[11px] text-[#cbd5e1]">
            Verified Legal & Tax Calculations · Unbiased Professional Directory
          </div>
        </div>
      </div>

      {/* Primary Navigation */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b1b34] text-[#d7b25f] shadow-sm">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <div className="font-serif-display text-lg font-semibold leading-none text-[#0b1b34]">
              {BRAND_CONFIG.name}
            </div>
            <div className="text-[11px] font-medium tracking-wide text-[#526075]">
              For Citizens & Professionals
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#172030]">
          <Link href="/#about" className="hover:text-[#0e7c7b] transition-colors">
            What We Do
          </Link>
          <Link href="/#personas" className="hover:text-[#0e7c7b] transition-colors">
            Who We Help
          </Link>
          <Link href="/#credits" className="hover:text-[#0e7c7b] transition-colors">
            How Credits Work
          </Link>
          <Link href="/#trust" className="hover:text-[#0e7c7b] transition-colors">
            Trust & Privacy
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <label className="hidden sm:inline-flex items-center gap-1 rounded-md border border-[#e2ddd2] bg-white px-2 py-1.5 text-xs text-[#172030]">
            <Globe className="h-3.5 w-3.5 text-[#526075]" />
            <select
              aria-label="Select interface language"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-transparent text-xs font-medium outline-none"
            >
              {SUPPORTED_LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/workspace?tab=credits"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d7b25f] bg-[#f6eedb] px-3 py-1.5 text-xs font-semibold text-[#0b1b34] tabular-nums hover:bg-[#efe1c0]"
              >
                <Coins className="h-3.5 w-3.5 text-[#b88a2e]" />
                {user.creditBalance} Credits
              </Link>
              <Link
                href="/workspace"
                className="rounded-lg bg-[#0b1b34] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#142a4d]"
              >
                My Workspace
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-lg border border-[#e2ddd2] bg-white px-3.5 py-2 text-xs font-semibold text-[#0b1b34] hover:bg-[#f2efe8]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-[#0b1b34] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#142a4d]"
              >
                Get {BRAND_CONFIG.credits.signupWelcomeCredits} Free Credits
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
