import type { PoolClient } from "pg";
import { BRAND_CONFIG } from "@/config/brand";

export type CreditTxType =
  | "SIGNUP_BONUS"
  | "REFERRAL_LOGIN_BONUS"
  | "SERVICE_INVITE_BONUS"
  | "SERVICE_SPEND"
  | "ADMIN_ADJUSTMENT";

export async function applyCreditDelta(
  client: PoolClient,
  params: {
    userId: string;
    delta: number;
    txType: CreditTxType;
    serviceCode?: string | null;
    referenceId?: string | null;
    description: string;
    metadata?: Record<string, unknown>;
  }
): Promise<{ balanceAfter: number }> {
  const locked = await client.query<{ credit_balance: number }>(
    `SELECT credit_balance FROM public.profiles WHERE id = $1 FOR UPDATE`,
    [params.userId]
  );

  const current = locked.rows[0]?.credit_balance;
  if (current === undefined) {
    throw new Error("User profile not found for credit transaction.");
  }

  const nextBalance = current + params.delta;
  if (nextBalance < 0) {
    throw new Error(
      `Insufficient credits: required ${Math.abs(params.delta)}, available ${current}.`
    );
  }

  await client.query(
    `UPDATE public.profiles SET credit_balance = $1 WHERE id = $2`,
    [nextBalance, params.userId]
  );

  await client.query(
    `INSERT INTO public.credit_ledger (
      user_id, delta, balance_after, tx_type, service_code, reference_id, description, metadata_json
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)`,
    [
      params.userId,
      params.delta,
      nextBalance,
      params.txType,
      params.serviceCode ?? null,
      params.referenceId ?? null,
      params.description,
      JSON.stringify(params.metadata ?? {}),
    ]
  );

  return { balanceAfter: nextBalance };
}

/**
 * Awards credits to the owner of a referral/service link when another user registers
 * or logs in using that link. Idempotent per (referrer, invited, event_type) to avoid
 * duplicate farming while ensuring real invited users reward the service sharer.
 */
export async function awardReferralCreditIfEligible(
  client: PoolClient,
  params: {
    referralCode: string | null | undefined;
    invitedUserId: string;
    eventType: "SIGNUP_VIA_LINK" | "SERVICE_LOGIN_VIA_LINK";
    serviceCode?: string | null;
  }
): Promise<{ awardedToReferrer: number; awardedToInvited: number }> {
  const cleanCode = params.referralCode?.trim().toUpperCase();
  if (!cleanCode) return { awardedToReferrer: 0, awardedToInvited: 0 };

  const refRes = await client.query<{ id: string; full_name: string }>(
    `SELECT id, full_name FROM public.profiles WHERE referral_code = $1`,
    [cleanCode]
  );
  const referrer = refRes.rows[0];
  if (!referrer || referrer.id === params.invitedUserId) {
    return { awardedToReferrer: 0, awardedToInvited: 0 };
  }

  const bonus = BRAND_CONFIG.credits.referralLoginBonusCredits;
  const insertEvent = await client.query<{ id: string }>(
    `INSERT INTO public.referral_events (
      referrer_user_id, invited_user_id, event_type, service_code, credits_awarded
    ) VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (referrer_user_id, invited_user_id, event_type) DO NOTHING
    RETURNING id`,
    [
      referrer.id,
      params.invitedUserId,
      params.eventType,
      params.serviceCode ?? null,
      bonus,
    ]
  );

  if (insertEvent.rows.length === 0) {
    return { awardedToReferrer: 0, awardedToInvited: 0 };
  }

  const txType: CreditTxType =
    params.eventType === "SIGNUP_VIA_LINK"
      ? "REFERRAL_LOGIN_BONUS"
      : "SERVICE_INVITE_BONUS";

  await applyCreditDelta(client, {
    userId: referrer.id,
    delta: bonus,
    txType,
    serviceCode: params.serviceCode ?? null,
    referenceId: insertEvent.rows[0].id,
    description:
      params.eventType === "SIGNUP_VIA_LINK"
        ? `Referral bonus: invited user registered via your link (${cleanCode})`
        : `Service-link login bonus: user signed into services via your link (${cleanCode})`,
    metadata: { invitedUserId: params.invitedUserId, eventType: params.eventType },
  });

  let invitedBonus = 0;
  if (params.eventType === "SIGNUP_VIA_LINK") {
    invitedBonus = BRAND_CONFIG.credits.invitedServiceLoginBonus;
    await applyCreditDelta(client, {
      userId: params.invitedUserId,
      delta: invitedBonus,
      txType: "SERVICE_INVITE_BONUS",
      serviceCode: params.serviceCode ?? null,
      referenceId: insertEvent.rows[0].id,
      description: `Invited member bonus via referral code ${cleanCode}`,
      metadata: { referrerId: referrer.id },
    });
  }

  return { awardedToReferrer: bonus, awardedToInvited: invitedBonus };
}
