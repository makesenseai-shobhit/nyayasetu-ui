"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Archive,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  Download,
  FileCheck2,
  FileText,
  HelpCircle,
  LogOut,
  Scale,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  BRAND_CONFIG,
  PAID_PACK_SERVICE_CODES,
  PERSONA_META,
  type PersonaCode,
} from "@/config/brand";
import { getUiCopy } from "@/config/i18n";
import type { SessionUser } from "@/lib/auth";

interface LedgerRow {
  id: string;
  delta: number;
  balance_after: number;
  tx_type: string;
  service_code: string | null;
  description: string;
  created_at: string;
}

interface ExecutionRow {
  id: string;
  service_code: string;
  service_title: string;
  credits_spent: number;
  deterministic_output: Record<string, unknown>;
  grounded_summary: string;
  source_refs_json: string[];
  latency_ms: number;
  created_at: string;
}

interface ConsentRow {
  id: string;
  consent_version: string;
  purpose: string;
  granted: boolean;
  created_at: string;
}

interface AuditRow {
  id: string;
  action: string;
  resource_type: string;
  resource_id: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
}

interface GapRow {
  id: string;
  customer_segment: string;
  sanitized_query_summary: string;
  review_status: string;
  created_at: string;
}

type TabKey = "workbench" | "bitemporal" | "flywheel" | "credits" | "trust";

function renderReadableValue(val: unknown): React.ReactNode {
  if (Array.isArray(val)) {
    return (
      <ul className="mt-1 space-y-1">
        {val.map((item, idx) => (
          <li key={idx} className="flex items-start gap-1.5 text-xs text-[#172030]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#0e7c7b] shrink-0 mt-0.5" />
            <span>{String(item)}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (val && typeof val === "object") {
    return (
      <div className="mt-1 space-y-1.5 pl-2 border-l-2 border-[#e2ddd2]">
        {Object.entries(val as Record<string, unknown>).map(([k, v]) => (
          <div key={k} className="text-xs">
            <span className="font-semibold capitalize text-[#526075]">{k}: </span>
            {renderReadableValue(v)}
          </div>
        ))}
      </div>
    );
  }
  return <span className="text-xs font-medium text-[#0b1b34]">{String(val)}</span>;
}

const BITEMPORAL_PRESETS = [
  {
    label: "CGST 74A (Before Finance Act 2024)",
    validAt: "2024-05-01",
    systemAt: "2024-06-01",
    sectionKey: "IN_GST_DEMAND",
  },
  {
    label: "CGST 74A (Retrospective Effect Known)",
    validAt: "2024-05-01",
    systemAt: "2024-09-01",
    sectionKey: "IN_GST_DEMAND",
  },
  {
    label: "Pre-BNS Criminal Law (IPC 420)",
    validAt: "2024-06-15",
    systemAt: "",
    sectionKey: "IN_CRIM_CHEATING",
  },
  {
    label: "IT Act 2025 Effective (Apr 2026+)",
    validAt: "2026-04-15",
    systemAt: "",
    sectionKey: "IN_IT_SEARCH",
  },
  {
    label: "Pre-2020 FCRA 50% Cap",
    validAt: "2019-06-15",
    systemAt: "",
    sectionKey: "IN_FCRA_ADMIN_CAP",
  },
] as const;

export function WorkspaceClient({
  initialUser,
  initialPersona,
  initialTab,
  initialLang,
}: {
  initialUser: SessionUser;
  initialPersona: PersonaCode;
  initialTab: TabKey;
  initialLang?: string;
}) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser>(initialUser);
  const copy = getUiCopy(initialLang ?? user.preferredLanguage);
  const [tab, setTab] = useState<TabKey>(initialTab);
  const [persona, setPersona] = useState<PersonaCode>(initialPersona);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);

  const [referralStats, setReferralStats] = useState({ totalInvites: 0, totalCreditsEarned: 0 });
  const [creditLedger, setCreditLedger] = useState<LedgerRow[]>([]);
  const [executions, setExecutions] = useState<ExecutionRow[]>([]);
  const [consents, setConsents] = useState<ConsentRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [gapEvents, setGapEvents] = useState<GapRow[]>([]);

  const [citizenInput, setCitizenInput] = useState({
    causeOfActionDate: "2025-04-10",
    considerationInr: 185000,
    pincode: "500081",
    category: "INSURANCE_REJECTION",
  });
  const [advocateInput, setAdvocateInput] = useState({
    offenceDate: "2024-05-15",
    firDate: "2024-07-12",
    chequeDishonourMemoDate: "2026-11-10",
  });
  const [lawFirmInput, setLawFirmInput] = useState({
    summonsServedDate: "2026-10-15",
    urgentInterimRelief: false,
    mediationCompleted: true,
  });
  const [caInput, setCaInput] = useState({
    periodStartYear: 2024,
    taxDomain: "GST" as "GST" | "INCOME_TAX",
    hasValidDin: false,
    disputedTaxInr: 1200000,
  });
  const [csInput, setCsInput] = useState({
    foreignReceiptsInr: 5000000,
    adminExpenseInr: 850000,
    plannedSubGrantInr: 0,
    paidUpCapitalCr: 60,
    turnoverCr: 180,
    transactionDate: "2026-04-15",
  });

  const [execLoading, setExecLoading] = useState(false);
  const [execError, setExecError] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<{
    executionId: string;
    serviceCode: string;
    creditsSpent: number;
    groundedSummary: string;
    sourceRefs: string[];
    deterministicOutput: Record<string, unknown>;
  } | null>(null);

  const [btValidAt, setBtValidAt] = useState("2024-06-15");
  const [btSystemAt, setBtSystemAt] = useState("");
  const [btSectionKey, setBtSectionKey] = useState("ALL");
  const [btResult, setBtResult] = useState<{
    validAt?: string;
    systemAt?: string;
    statutes: Array<Record<string, unknown>>;
    cases: Array<Record<string, unknown>>;
    rateSchedules?: Array<Record<string, unknown>>;
  } | null>(null);

  const [fwQuery, setFwQuery] = useState(
    "Cross-border crypto DAO treasury taxation under Indian foreign exchange and tax rules"
  );
  const [fwResult, setFwResult] = useState<Record<string, unknown> | null>(null);

  async function refreshAccount() {
    const res = await fetch("/api/me");
    if (!res.ok) return;
    const data = await res.json();
    if (data.user) setUser(data.user);
    setReferralStats(data.referralStats || { totalInvites: 0, totalCreditsEarned: 0 });
    setCreditLedger(data.creditLedger || []);
    setExecutions(data.serviceExecutions || []);
    setConsents(data.dpdpConsents || []);
    setAuditLogs(data.auditLogs || []);
    setGapEvents(data.intentGapEvents || []);
  }

  async function runHistoricalLookup(
    validOverride?: string,
    systemOverride?: string,
    sectionOverride?: string
  ) {
    const valid = validOverride ?? btValidAt;
    const sys = systemOverride !== undefined ? systemOverride : btSystemAt;
    const sec = sectionOverride ?? btSectionKey;
    const qs = new URLSearchParams({
      validAt: valid,
      sectionKey: sec,
    });
    if (sys) {
      qs.set("systemAt", sys);
    }
    const res = await fetch(`/api/bitemporal/query?${qs.toString()}`);
    if (res.ok) {
      setBtResult(await res.json());
    }
  }

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      const [meRes, btRes] = await Promise.all([
        fetch("/api/me"),
        fetch("/api/bitemporal/query?validAt=2024-06-15&sectionKey=ALL"),
      ]);
      if (!active) return;
      if (meRes.ok) {
        const data = await meRes.json();
        if (data.user) setUser(data.user);
        setReferralStats(data.referralStats || { totalInvites: 0, totalCreditsEarned: 0 });
        setCreditLedger(data.creditLedger || []);
        setExecutions(data.serviceExecutions || []);
        setConsents(data.dpdpConsents || []);
        setAuditLogs(data.auditLogs || []);
        setGapEvents(data.intentGapEvents || []);
      }
      if (btRes.ok) {
        setBtResult(await btRes.json());
      }
    }
    void loadInitial();
    return () => {
      active = false;
    };
  }, []);

  async function executeService(serviceCode: string, input: Record<string, unknown>) {
    setExecLoading(true);
    setExecError(null);
    try {
      const res = await fetch("/api/services/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceCode, input }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExecError(data.error || "Could not complete request.");
        return;
      }
      setLatestResult({
        executionId: data.executionId,
        serviceCode,
        creditsSpent: data.creditsSpent,
        groundedSummary: data.groundedSummary,
        sourceRefs: data.sourceRefs || [],
        deterministicOutput: data.deterministicOutput || {},
      });
      setUser((prev) => ({ ...prev, creditBalance: data.creditBalance }));
      await refreshAccount();
    } finally {
      setExecLoading(false);
    }
  }

  async function handleSuggestTopic(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/intent-gap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: fwQuery,
        customerSegment: persona,
        notifyUser: true,
      }),
    });
    if (res.ok) {
      setFwResult(await res.json());
      await refreshAccount();
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleEraseAccount() {
    if (
      !window.confirm(
        "Are you sure? This will permanently erase your account, credit history, and saved results."
      )
    ) {
      return;
    }
    const res = await fetch("/api/me", { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    }
  }

  function copyLink(path: string, label: string) {
    const full = typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    void navigator.clipboard.writeText(full);
    setCopiedMsg(`Copied ${label}`);
    setTimeout(() => setCopiedMsg(null), 2500);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      {/* Top User Card */}
      <div className="rounded-2xl border border-[#e2ddd2] bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#0e7c7b] font-semibold">
            <ShieldCheck className="h-4 w-4" />
            <span>{copy.workspace.privateBanner}</span>
          </div>
          <h1 className="mt-1 font-serif-display text-2xl font-semibold text-[#0b1b34]">
            Welcome, {user.fullName}
          </h1>
          <div className="text-xs text-[#526075]">
            {user.email} · Suite:{" "}
            <strong className="text-[#0b1b34]">{PERSONA_META[user.personaCode].label}</strong> ·
            Invite Code: <span className="font-mono font-bold">{user.referralCode}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-[#d7b25f] bg-[#f6eedb] px-4 py-2 text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a6518]">
              {copy.workspace.availableCredits}
            </div>
            <div className="flex items-center gap-1.5 text-lg font-bold text-[#0b1b34] tabular-nums">
              <Coins className="h-4 w-4 text-[#b88a2e]" />
              {user.creditBalance} {copy.nav.creditsLabel}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6d0c4] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#172030] hover:bg-[#faf8f4]"
          >
            <LogOut className="h-3.5 w-3.5" />
            {copy.workspace.signOut}
          </button>
        </div>
      </div>

      {/* Workspace Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#e2ddd2] pb-3">
        {(
          [
            ["workbench", copy.workspace.tabs.workbench],
            ["bitemporal", copy.workspace.tabs.bitemporal],
            ["flywheel", copy.workspace.tabs.flywheel],
            ["credits", `${copy.workspace.tabs.credits} (${user.creditBalance})`],
            ["trust", copy.workspace.tabs.trust],
          ] as Array<[TabKey, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              tab === key
                ? "bg-[#0b1b34] text-white"
                : "bg-white border border-[#e2ddd2] text-[#172030] hover:bg-[#f3efe6]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: WORKBENCHES */}
      {tab === "workbench" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {(["CITIZEN", "SOLO_ADVOCATE", "LAW_FIRM", "CA", "CS"] as PersonaCode[]).map(
                (code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setPersona(code);
                      setLatestResult(null);
                      setExecError(null);
                    }}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors ${
                      persona === code
                        ? "border-[#0e7c7b] bg-[#e6f4f3] text-[#0e7c7b]"
                        : "border-[#e2ddd2] bg-white text-[#526075] hover:text-[#0b1b34]"
                    }`}
                  >
                    {PERSONA_META[code].label}
                  </button>
                )
              )}
            </div>
            <Link
              href={`/services/${PERSONA_META[persona].slug}`}
              className="text-xs font-semibold text-[#0e7c7b] hover:underline"
            >
              Read full {PERSONA_META[persona].shortLabel} guide →
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm space-y-4">
              <div>
                <h2 className="font-serif-display text-2xl font-semibold text-[#0b1b34]">
                  {PERSONA_META[persona].label}
                </h2>
                <p className="mt-1 text-xs text-[#526075]">
                  {PERSONA_META[persona].homepageSummary}
                </p>
              </div>

              {persona === "CITIZEN" && (
                <div className="space-y-3 text-xs">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">When did the issue happen?</span>
                      <input
                        type="date"
                        value={citizenInput.causeOfActionDate}
                        onChange={(e) =>
                          setCitizenInput({ ...citizenInput, causeOfActionDate: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Amount You Paid (Rs)</span>
                      <input
                        type="number"
                        value={citizenInput.considerationInr}
                        onChange={(e) =>
                          setCitizenInput({
                            ...citizenInput,
                            considerationInr: Number(e.target.value),
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Your PIN Code</span>
                      <input
                        type="text"
                        value={citizenInput.pincode}
                        onChange={(e) =>
                          setCitizenInput({ ...citizenInput, pincode: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Type of Dispute</span>
                      <select
                        value={citizenInput.category}
                        onChange={(e) =>
                          setCitizenInput({ ...citizenInput, category: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      >
                        <option value="INSURANCE_REJECTION">Insurance Claim Rejection</option>
                        <option value="ECOMMERCE_DEFECT">E-Commerce / Defective Product</option>
                        <option value="REAL_ESTATE">Builder Delay</option>
                        <option value="MEDICAL_NEGLIGENCE">Medical Negligence</option>
                      </select>
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CITIZEN_EJAGRITI_TRIAGE", citizenInput)}
                      className="rounded-xl border border-[#0b1b34] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1b34] hover:bg-[#faf8f4]"
                    >
                      Check Eligibility & Fee (Free)
                    </button>
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CITIZEN_EJAGRITI_PACKET", citizenInput)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
                    >
                      <Coins className="h-3.5 w-3.5 text-[#d7b25f]" />
                      Build Filing & Notice Pack (25 Cr)
                    </button>
                  </div>
                </div>
              )}

              {persona === "SOLO_ADVOCATE" && (
                <div className="space-y-3 text-xs">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Date of Offence</span>
                      <input
                        type="date"
                        value={advocateInput.offenceDate}
                        onChange={(e) =>
                          setAdvocateInput({ ...advocateInput, offenceDate: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Date of FIR Registration</span>
                      <input
                        type="date"
                        value={advocateInput.firDate}
                        onChange={(e) =>
                          setAdvocateInput({ ...advocateInput, firDate: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>
                  <label className="block">
                    <span className="font-semibold text-[#172030]">
                      Cheque Return Memo Date (Optional)
                    </span>
                    <input
                      type="date"
                      value={advocateInput.chequeDishonourMemoDate}
                      onChange={(e) =>
                        setAdvocateInput({
                          ...advocateInput,
                          chequeDishonourMemoDate: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() =>
                        void executeService("ADVOCATE_BNSS531_RESOLVER", advocateInput)
                      }
                      className="rounded-xl border border-[#0b1b34] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1b34] hover:bg-[#faf8f4]"
                    >
                      Check Applicable Law & Deadlines (Free)
                    </button>
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("ADVOCATE_PLEADING_PACK", advocateInput)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
                    >
                      <Coins className="h-3.5 w-3.5 text-[#d7b25f]" />
                      Build Bilingual Pleading Pack (15 Cr)
                    </button>
                  </div>
                </div>
              )}

              {persona === "LAW_FIRM" && (
                <div className="space-y-3 text-xs">
                  <label className="block">
                    <span className="font-semibold text-[#172030]">
                      Date Summons Were Served
                    </span>
                    <input
                      type="date"
                      value={lawFirmInput.summonsServedDate}
                      onChange={(e) =>
                        setLawFirmInput({ ...lawFirmInput, summonsServedDate: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                    />
                  </label>
                  <div className="flex flex-wrap gap-4 pt-1">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={lawFirmInput.mediationCompleted}
                        onChange={(e) =>
                          setLawFirmInput({
                            ...lawFirmInput,
                            mediationCompleted: e.target.checked,
                          })
                        }
                      />
                      <span>Pre-Institution Mediation Completed</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={lawFirmInput.urgentInterimRelief}
                        onChange={(e) =>
                          setLawFirmInput({
                            ...lawFirmInput,
                            urgentInterimRelief: e.target.checked,
                          })
                        }
                      />
                      <span>Urgent Interim Relief Sought</span>
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("LAWFIRM_COMMERCIAL_SLA", lawFirmInput)}
                      className="rounded-xl border border-[#0b1b34] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1b34] hover:bg-[#faf8f4]"
                    >
                      Check 120-Day Filing Deadline (Free)
                    </button>
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() =>
                        void executeService("LAWFIRM_EFILING3_COMPILER", lawFirmInput)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
                    >
                      <Coins className="h-3.5 w-3.5 text-[#d7b25f]" />
                      Build e-Filing Bundle Checklist (30 Cr)
                    </button>
                  </div>
                </div>
              )}

              {persona === "CA" && (
                <div className="space-y-3 text-xs">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Tax Type</span>
                      <select
                        value={caInput.taxDomain}
                        onChange={(e) =>
                          setCaInput({
                            ...caInput,
                            taxDomain: e.target.value as "GST" | "INCOME_TAX",
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      >
                        <option value="GST">GST Notice / Appeal</option>
                        <option value="INCOME_TAX">Income Tax Notice / Appeal</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">
                        Financial / Tax Year Starting (e.g. 2024 or 2026)
                      </span>
                      <input
                        type="number"
                        value={caInput.periodStartYear}
                        onChange={(e) =>
                          setCaInput({ ...caInput, periodStartYear: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 items-end">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Disputed Tax Amount (Rs)</span>
                      <input
                        type="number"
                        value={caInput.disputedTaxInr}
                        onChange={(e) =>
                          setCaInput({ ...caInput, disputedTaxInr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="flex items-center gap-2 pb-2">
                      <input
                        type="checkbox"
                        checked={caInput.hasValidDin}
                        onChange={(e) => setCaInput({ ...caInput, hasValidDin: e.target.checked })}
                      />
                      <span>Notice Includes a Valid DIN</span>
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CA_TAX_DIN_ROUTER", caInput)}
                      className="rounded-xl border border-[#0b1b34] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1b34] hover:bg-[#faf8f4]"
                    >
                      Check Tax Law & Notice Validity (Free)
                    </button>
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CA_SCN_REPLY_PACK", caInput)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
                    >
                      <Coins className="h-3.5 w-3.5 text-[#d7b25f]" />
                      Build Notice Reply & Appeal Pack (20 Cr)
                    </button>
                  </div>
                </div>
              )}

              {persona === "CS" && (
                <div className="space-y-3 text-xs">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Foreign Receipts (Rs)</span>
                      <input
                        type="number"
                        value={csInput.foreignReceiptsInr}
                        onChange={(e) =>
                          setCsInput({ ...csInput, foreignReceiptsInr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Admin Expenses (Rs)</span>
                      <input
                        type="number"
                        value={csInput.adminExpenseInr}
                        onChange={(e) =>
                          setCsInput({ ...csInput, adminExpenseInr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Planned Sub-Grant (Rs)</span>
                      <input
                        type="number"
                        value={csInput.plannedSubGrantInr}
                        onChange={(e) =>
                          setCsInput({ ...csInput, plannedSubGrantInr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Paid-Up Capital (Rs Cr)</span>
                      <input
                        type="number"
                        value={csInput.paidUpCapitalCr}
                        onChange={(e) =>
                          setCsInput({ ...csInput, paidUpCapitalCr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Annual Turnover (Rs Cr)</span>
                      <input
                        type="number"
                        value={csInput.turnoverCr}
                        onChange={(e) =>
                          setCsInput({ ...csInput, turnoverCr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Transaction Date</span>
                      <input
                        type="date"
                        value={csInput.transactionDate}
                        onChange={(e) =>
                          setCsInput({ ...csInput, transactionDate: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CS_FCRA_THRESHOLD_AUDIT", csInput)}
                      className="rounded-xl border border-[#0b1b34] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1b34] hover:bg-[#faf8f4]"
                    >
                      Check FCRA & Company Rules (Free)
                    </button>
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CS_SEBI_FC4_PACK", csInput)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
                    >
                      <Coins className="h-3.5 w-3.5 text-[#d7b25f]" />
                      Build FC-4, SEBI & Board Pack (20 Cr)
                    </button>
                  </div>
                </div>
              )}

              {execError && (
                <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-800">
                  {execError}
                </div>
              )}
            </div>

            {/* Output Panel (Clean Structured Cards) */}
            <div className="lg:col-span-6 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 border-b border-[#f0ece3] pb-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0b1b34]">
                  <FileCheck2 className="h-4 w-4 text-[#0e7c7b]" />
                  Verified Result
                </div>
                {latestResult && (
                  <span className="text-[11px] font-medium text-[#526075]">
                    {latestResult.creditsSpent === 0
                      ? "Free Check"
                      : `${latestResult.creditsSpent} Credits Used`}
                  </span>
                )}
              </div>

              {latestResult ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-[#0b1b34]">
                    <div className="font-semibold flex items-center gap-1.5 text-emerald-800 mb-1">
                      <CheckCircle2 className="h-4 w-4" />
                      Summary
                    </div>
                    {latestResult.groundedSummary}
                  </div>

                  <div className="grid gap-2.5">
                    {Object.entries(latestResult.deterministicOutput).map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-3"
                      >
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#526075]">
                          {label}
                        </div>
                        <div className="mt-0.5">{renderReadableValue(value)}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-semibold text-[#526075]">Based on:</span>
                    {latestResult.sourceRefs.map((ref) => (
                      <span
                        key={ref}
                        className="rounded-md border border-[#d6d0c4] bg-white px-2 py-0.5 text-[11px] font-medium text-[#0b1b34]"
                      >
                        {ref}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#f0ece3] pt-3">
                    <a
                      href={`/api/services/executions/${latestResult.executionId}/download?format=pdf`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#0b1b34] bg-white px-3 py-1.5 text-xs font-semibold text-[#0b1b34] hover:bg-[#faf8f4]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download PDF Report
                    </a>
                    {PAID_PACK_SERVICE_CODES.has(latestResult.serviceCode) && (
                      <>
                        <a
                          href={`/api/services/executions/${latestResult.executionId}/download?format=docx`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#0e7c7b] bg-[#e6f4f3] px-3 py-1.5 text-xs font-semibold text-[#0e7c7b] hover:bg-[#d5ecea]"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Download Editable DOCX
                        </a>
                        <a
                          href={`/api/services/executions/${latestResult.executionId}/download?format=zip`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b1b34] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
                        >
                          <Archive className="h-3.5 w-3.5 text-[#d7b25f]" />
                          Download Filing Bundle (.zip)
                        </a>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center text-xs text-[#526075]">
                  Fill in the details on the left and run a free check or use your credits to
                  generate a complete document pack.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HISTORICAL LAW LOOKUP */}
      {tab === "bitemporal" && (
        <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm space-y-5">
          <div className="border-b border-[#f0ece3] pb-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b88a2e]">
              <Clock className="h-4 w-4" />
              Bitemporal SCD Type 2 Point-in-Time Legal History
            </div>
            <h2 className="mt-1 font-serif-display text-2xl font-semibold text-[#0b1b34]">
              {copy.workspace.bitemporalTitle}
            </h2>
            <p className="mt-1 text-xs text-[#526075]">{copy.workspace.bitemporalSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#526075]">Quick Scenarios:</span>
            {BITEMPORAL_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setBtValidAt(preset.validAt);
                  setBtSystemAt(preset.systemAt);
                  setBtSectionKey(preset.sectionKey);
                  void runHistoricalLookup(preset.validAt, preset.systemAt, preset.sectionKey);
                }}
                className="rounded-full border border-[#e2ddd2] bg-[#faf8f4] px-2.5 py-1 text-[11px] font-medium text-[#0b1b34] hover:border-[#0e7c7b] hover:bg-[#e6f4f3]"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-4 items-end text-xs">
            <label className="block">
              <span className="font-semibold text-[#172030]">
                Incident / Tax Date (Valid Time)
              </span>
              <input
                type="date"
                value={btValidAt}
                onChange={(e) => setBtValidAt(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#172030]">
                Knowledge As-Of Date (System Time)
              </span>
              <input
                type="date"
                value={btSystemAt}
                onChange={(e) => setBtSystemAt(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#172030]">Legal Topic</span>
              <select
                value={btSectionKey}
                onChange={(e) => setBtSectionKey(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
              >
                <option value="ALL">All Legal & Tax Topics</option>
                <option value="IN_CRIM_CHEATING">Criminal Law (Cheating: IPC vs BNS)</option>
                <option value="IN_IT_SEARCH">Income Tax (1961 Act vs 2025 Act)</option>
                <option value="IN_GST_DEMAND">GST Demands (Sec 73/74 vs Sec 74A)</option>
                <option value="IN_FCRA_ADMIN_CAP">FCRA Expense Limit (50% vs 20%)</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => void runHistoricalLookup()}
              className="rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
            >
              {copy.workspace.bitemporalLookupBtn}
            </button>
          </div>

          {btResult && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0b1b34] mb-2.5">
                  1. Active Statutory Versions ({btResult.statutes.length})
                </h3>
                {btResult.statutes.length === 0 ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                    No statutory slice had been asserted into the knowledge base as of{" "}
                    <strong>{btSystemAt || "today"}</strong> for valid date{" "}
                    <strong>{btValidAt}</strong>.
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {btResult.statutes.map((row) => (
                      <div
                        key={String(row.version_id)}
                        className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-4 text-xs space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#0b1b34]">
                            {String(row.statute_code).replaceAll("_", " ")} · Section{" "}
                            {String(row.section_number)}
                          </span>
                          <div className="flex gap-1.5">
                            {Boolean(row.retrospective_flag) && (
                              <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                                Applied Retrospectively
                              </span>
                            )}
                            <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-900">
                              {String(row.judicial_validity_status || "In Force")}
                            </span>
                          </div>
                        </div>
                        <div className="font-semibold text-[#172030]">{String(row.title)}</div>
                        <p className="text-[#526075]">{String(row.plain_language_summary)}</p>
                        <div className="text-[11px] text-[#526075]">
                          {String(row.amendment_note)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0b1b34] mb-2.5 flex items-center gap-1.5">
                  <Scale className="h-3.5 w-3.5 text-[#0e7c7b]" />
                  2. Binding Judicial Precedents & Case History ({btResult.cases.length})
                </h3>
                {btResult.cases.length === 0 ? (
                  <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-4 text-xs text-[#526075]">
                    No seeded precedent rulings in force before {btValidAt}.
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {btResult.cases.map((c) => (
                      <div
                        key={String(c.history_id)}
                        className="rounded-xl border border-[#e2ddd2] bg-white p-4 text-xs space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#526075]">
                            {String(c.forum_type)} · {String(c.canonical_case_id)}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                              c.precedent_treatment === "GOOD_LAW"
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-red-100 text-red-900"
                            }`}
                          >
                            {String(c.precedent_treatment)}
                          </span>
                        </div>
                        <div className="font-semibold text-[#0b1b34]">{String(c.case_title)}</div>
                        <p className="text-[#526075]">{String(c.summary_note)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {btResult.rateSchedules && btResult.rateSchedules.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0b1b34] mb-2.5">
                    3. Active Rate & Threshold Schedules ({btResult.rateSchedules.length})
                  </h3>
                  <div className="grid gap-3 md:grid-cols-3">
                    {btResult.rateSchedules.map((rs) => (
                      <div
                        key={String(rs.id)}
                        className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-3.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#0b1b34]">
                            {String(rs.schedule_domain)}
                          </span>
                          <span className="font-mono text-[10px] text-[#0e7c7b]">
                            {String(rs.rule_code)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#526075]">
                          Valid: {String(rs.effective_period)}
                        </div>
                        <div className="text-[11px] text-[#526075]">
                          {renderReadableValue(rs.parameters_json)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REQUEST A TOPIC */}
      {tab === "flywheel" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0e7c7b]">
              <Sparkles className="h-4 w-4" />
              Help Us Expand Coverage
            </div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#0b1b34]">
              Ask a Question or Request a New Topic
            </h2>
            <p className="text-xs text-[#526075]">
              If our automated workflows don&apos;t cover your exact situation yet, we don&apos;t
              guess. We log your topic (without personal details) so our legal and tax specialists
              can verify the rules and add it quickly.
            </p>
            <form onSubmit={handleSuggestTopic} className="space-y-3">
              <textarea
                rows={3}
                value={fwQuery}
                onChange={(e) => setFwQuery(e.target.value)}
                className="w-full rounded-xl border border-[#d6d0c4] bg-[#faf8f4] p-3 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
              >
                Check Coverage or Submit Request
              </button>
            </form>
            {fwResult && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs space-y-1">
                <div className="font-semibold text-[#0b1b34] flex items-center gap-1.5">
                  <HelpCircle className="h-4 w-4 text-amber-600" />
                  {Boolean(fwResult.isGap) ? "Request Logged for Specialist Review" : "Topic Supported"}
                </div>
                <div>{String(fwResult.previewSummary)}</div>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm space-y-3">
            <h3 className="font-semibold text-sm text-[#0b1b34]">Your Recent Topic Requests</h3>
            <div className="space-y-2 max-h-80 overflow-auto">
              {gapEvents.length === 0 ? (
                <div className="text-xs text-[#526075]">No topic requests submitted yet.</div>
              ) : (
                gapEvents.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-lg border border-[#e2ddd2] bg-[#faf8f4] p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between text-[11px] text-[#526075]">
                      <span className="font-semibold text-[#0b1b34]">{g.customer_segment}</span>
                      <span>Status: {g.review_status}</span>
                    </div>
                    <div className="text-[#172030]">{g.sanitized_query_summary}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CREDITS & INVITES */}
      {tab === "credits" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#0b1b34] bg-[#0b1b34] p-6 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#d7b25f]">
                Earn +{BRAND_CONFIG.credits.referralLoginBonusCredits} Credits per Invited Login
              </div>
              <h2 className="font-serif-display text-2xl font-semibold">
                Share Your Service Link to Earn Credits
              </h2>
              <p className="text-xs text-[#cbd5e1]">
                People joined via your link: <strong>{referralStats.totalInvites}</strong> · Bonus
                credits earned: <strong>{referralStats.totalCreditsEarned}</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyLink(`/?ref=${user.referralCode}`, "Homepage Share Link")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#d7b25f] px-4 py-2.5 text-xs font-bold text-[#0b1b34]"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Homepage Link
              </button>
              <button
                type="button"
                onClick={() =>
                  copyLink(
                    `/login?ref=${user.referralCode}&service=WORKSPACE`,
                    "Service Login Link"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/25"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Service Login Link
              </button>
              {copiedMsg && (
                <span className="self-center text-xs font-semibold text-emerald-300">
                  {copiedMsg}
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-sm text-[#0b1b34] mb-3">Credit History</h3>
              <div className="space-y-2 max-h-80 overflow-auto">
                {creditLedger.map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#e2ddd2] bg-[#faf8f4] px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#0b1b34]">{row.description}</div>
                      <div className="text-[11px] text-[#526075]">
                        {new Date(row.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right tabular-nums shrink-0">
                      <div
                        className={`font-bold ${
                          row.delta >= 0 ? "text-emerald-700" : "text-red-700"
                        }`}
                      >
                        {row.delta >= 0 ? `+${row.delta}` : row.delta}
                      </div>
                      <div className="text-[11px] text-[#526075]">Bal: {row.balance_after}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-sm text-[#0b1b34] mb-3">Saved Tool Runs</h3>
              <div className="space-y-2 max-h-80 overflow-auto">
                {executions.length === 0 ? (
                  <div className="text-xs text-[#526075]">No tool runs saved yet.</div>
                ) : (
                  executions.map((ex) => (
                    <div
                      key={ex.id}
                      className="rounded-lg border border-[#e2ddd2] bg-[#faf8f4] p-3 text-xs space-y-2"
                    >
                      <div className="flex justify-between font-semibold text-[#0b1b34]">
                        <span>{ex.service_title}</span>
                        <span className="tabular-nums">
                          {ex.credits_spent === 0 ? "Free" : `${ex.credits_spent} Cr`}
                        </span>
                      </div>
                      <div className="text-[#526075]">{ex.grounded_summary}</div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={`/api/services/executions/${ex.id}/download?format=pdf`}
                          className="inline-flex items-center gap-1 rounded border border-[#d6d0c4] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0b1b34] hover:bg-[#f2efe8]"
                        >
                          <Download className="h-3 w-3" />
                          PDF
                        </a>
                        {PAID_PACK_SERVICE_CODES.has(ex.service_code) && (
                          <>
                            <a
                              href={`/api/services/executions/${ex.id}/download?format=docx`}
                              className="inline-flex items-center gap-1 rounded border border-[#0e7c7b] bg-[#e6f4f3] px-2.5 py-1 text-[11px] font-semibold text-[#0e7c7b]"
                            >
                              <FileText className="h-3 w-3" />
                              DOCX
                            </a>
                            <a
                              href={`/api/services/executions/${ex.id}/download?format=zip`}
                              className="inline-flex items-center gap-1 rounded bg-[#0b1b34] px-2.5 py-1 text-[11px] font-semibold text-white"
                            >
                              <Archive className="h-3 w-3 text-[#d7b25f]" />
                              ZIP
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PRIVACY & ACTIVITY */}
      {tab === "trust" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm space-y-4">
            <h2 className="font-serif-display text-xl font-semibold text-[#0b1b34]">
              Your Privacy & Data Rights
            </h2>
            <p className="text-xs text-[#526075]">
              Your records stay securely in <strong>India</strong> and are never used to train AI
              models. You can download or permanently delete your data anytime:
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="/api/me/export"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
              >
                <Download className="h-3.5 w-3.5" />
                Download My Data
              </a>
              <button
                type="button"
                onClick={handleEraseAccount}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete My Account
              </button>
            </div>
            <div className="pt-2 space-y-2">
              <div className="text-xs font-semibold text-[#0b1b34]">Recorded Consents</div>
              {consents.map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg border border-[#e2ddd2] bg-[#faf8f4] p-2.5 text-xs text-[#526075]"
                >
                  <strong className="text-[#0b1b34]">
                    {c.purpose.replaceAll("_", " ")}
                  </strong>{" "}
                  (v{c.consent_version}) · Granted
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
            <h3 className="font-semibold text-sm text-[#0b1b34] mb-3">Recent Account Activity</h3>
            <div className="space-y-2 max-h-96 overflow-auto">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-lg border border-[#e2ddd2] bg-[#faf8f4] p-3 text-xs flex justify-between gap-2"
                >
                  <div>
                    <span className="font-semibold text-[#0b1b34]">
                      {log.action.replaceAll("_", " ")}
                    </span>
                    <div className="text-[11px] text-[#526075]">{log.resource_type}</div>
                  </div>
                  <span className="text-[11px] text-[#526075] shrink-0">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
