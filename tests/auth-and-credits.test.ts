import { describe, expect, it } from "vitest";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";
import { applyCreditDelta, awardReferralCreditIfEligible } from "@/lib/credits";

describe("Auth password hashing & session token verification", () => {
  it("hashes and verifies passwords with scrypt timingSafeEqual", () => {
    const hash = hashPassword("NyayaSetu#2026");
    expect(verifyPassword("NyayaSetu#2026", hash)).toBe(true);
    expect(verifyPassword("WrongPassword", hash)).toBe(false);
    expect(verifyPassword("NyayaSetu#2026", "malformed")).toBe(false);
  });

  it("signs and verifies session tokens and rejects tampered payloads", () => {
    const token = signSessionToken("user-123");
    expect(verifySessionToken(token)).toEqual({ uid: "user-123" });

    const [payload, sig] = token.split(".");
    const tampered = `${payload}.${sig.slice(0, -1)}X`;
    expect(verifySessionToken(tampered)).toBeNull();
  });
});

describe("Credit ledger & referral bonuses", () => {
  it("prevents negative balance spends and writes append-only ledger rows", async () => {
    let balance = 10;
    const ledgerInserts: unknown[] = [];
    const mockClient = {
      async query(sql: string, params?: unknown[]) {
        if (sql.includes("FOR UPDATE")) {
          return { rows: [{ credit_balance: balance }] };
        }
        if (sql.includes("UPDATE public.profiles")) {
          balance = Number(params?.[0]);
          return { rows: [] };
        }
        if (sql.includes("INSERT INTO public.credit_ledger")) {
          ledgerInserts.push(params);
          return { rows: [] };
        }
        return { rows: [] };
      },
    };

    await expect(
      applyCreditDelta(mockClient as never, {
        userId: "u1",
        delta: -25,
        txType: "SERVICE_SPEND",
        description: "Test overspend",
      })
    ).rejects.toThrow(/Insufficient credits/);

    const ok = await applyCreditDelta(mockClient as never, {
      userId: "u1",
      delta: 50,
      txType: "REFERRAL_LOGIN_BONUS",
      description: "Referral bonus",
    });
    expect(ok.balanceAfter).toBe(60);
    expect(ledgerInserts).toHaveLength(1);
  });

  it("awards referrer +50 and invited +25 idempotently and blocks self-referral", async () => {
    const balances = new Map<string, number>([
      ["ref-user", 100],
      ["new-user", 100],
    ]);
    const awardedEvents = new Set<string>();

    const mockClient = {
      async query(sql: string, params?: unknown[]) {
        if (sql.includes("WHERE referral_code =")) {
          return { rows: [{ id: "ref-user", full_name: "Referrer" }] };
        }
        if (sql.includes("INSERT INTO public.referral_events")) {
          const key = `${params?.[0]}:${params?.[1]}:${params?.[2]}`;
          if (awardedEvents.has(key)) return { rows: [] };
          awardedEvents.add(key);
          return { rows: [{ id: "evt-1" }] };
        }
        if (sql.includes("FOR UPDATE")) {
          const uid = String(params?.[0]);
          return { rows: [{ credit_balance: balances.get(uid) }] };
        }
        if (sql.includes("UPDATE public.profiles")) {
          balances.set(String(params?.[1]), Number(params?.[0]));
          return { rows: [] };
        }
        return { rows: [] };
      },
    };

    const selfAttempt = await awardReferralCreditIfEligible(mockClient as never, {
      referralCode: "REF-123",
      invitedUserId: "ref-user",
      eventType: "SIGNUP_VIA_LINK",
    });
    expect(selfAttempt).toEqual({ awardedToReferrer: 0, awardedToInvited: 0 });

    const first = await awardReferralCreditIfEligible(mockClient as never, {
      referralCode: "REF-123",
      invitedUserId: "new-user",
      eventType: "SIGNUP_VIA_LINK",
    });
    expect(first).toEqual({ awardedToReferrer: 50, awardedToInvited: 25 });
    expect(balances.get("ref-user")).toBe(150);
    expect(balances.get("new-user")).toBe(125);

    const duplicate = await awardReferralCreditIfEligible(mockClient as never, {
      referralCode: "REF-123",
      invitedUserId: "new-user",
      eventType: "SIGNUP_VIA_LINK",
    });
    expect(duplicate).toEqual({ awardedToReferrer: 0, awardedToInvited: 0 });
  });
});
