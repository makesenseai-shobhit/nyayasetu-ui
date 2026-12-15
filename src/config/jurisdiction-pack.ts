export interface JurisdictionEthicsPolicy {
  allowPaidRanking: boolean;
  allowStarRatings: boolean;
  allowLeadBidding: boolean;
  allowReferralCommission: boolean;
  directorySortMode: "neutral_rotating_deterministic" | "configurable";
  advocateProfileSchema: "bci_5_particulars_only" | "standard";
  prohibitedApiFields: readonly string[];
}

export interface CpaFeeSlab {
  maxInr: number | null;
  feeInr: number;
}

export interface DeterministicScheduleBundle {
  cpa: {
    limitationYears: number;
    dcdrcMaxInr: number;
    scdrMaxInr: number;
    feeSlabs: CpaFeeSlab[];
  };
  criminal: {
    cutoffDate: string;
    ni138DemandNoticeDays: number;
    ni138DrawerCureDays: number;
    ni138ComplaintFilingDays: number;
  };
  commercialCourts: {
    baselineDays: number;
    absoluteForfeitureDays: number;
    efilingMaxMbAppellate: number;
    efilingMaxMbHighCourt: number;
  };
  tax: {
    itTransitionStartYear: number;
    itAppealPreDepositPct: number;
    gstSec74aStartYear: number;
    gstFirstAppealPreDepositPct: number;
    gstPreDepositGstatPct: number;
  };
  fcra: {
    adminCapPct: number;
    subGrantingAllowed: boolean;
    primaryBankName: string;
  };
  mca: {
    secretarialAuditPaidUpCr: number;
    secretarialAuditTurnoverCr: number;
    internalAuditPaidUpCr: number;
    internalAuditTurnoverCr: number;
    csrTurnoverCr: number;
  };
  scheduleSourceRefs: string[];
}

export interface JurisdictionPack {
  code: "IN";
  name: string;
  legalSystem: string;
  currencyCode: string;
  defaultTimezone: string;
  dataResidencyRegion: string;
  courtHierarchy: readonly string[];
  ethicsPolicy: JurisdictionEthicsPolicy;
  defaultSchedules: DeterministicScheduleBundle;
}

export const PROHIBITED_IN_ETHICS_FIELDS = [
  "star_rating",
  "review_count",
  "is_sponsored",
  "boost_score",
  "win_rate",
  "referral_fee",
] as const;

export const DEFAULT_IN_RATE_SCHEDULES: DeterministicScheduleBundle = {
  cpa: {
    limitationYears: 2,
    dcdrcMaxInr: 5_000_000,
    scdrMaxInr: 20_000_000,
    feeSlabs: [
      { maxInr: 500_000, feeInr: 0 },
      { maxInr: 1_000_000, feeInr: 200 },
      { maxInr: 2_000_000, feeInr: 400 },
      { maxInr: 5_000_000, feeInr: 1_000 },
      { maxInr: 10_000_000, feeInr: 2_000 },
      { maxInr: 20_000_000, feeInr: 2_500 },
      { maxInr: null, feeInr: 3_000 },
    ],
  },
  criminal: {
    cutoffDate: "2024-07-01",
    ni138DemandNoticeDays: 30,
    ni138DrawerCureDays: 15,
    ni138ComplaintFilingDays: 30,
  },
  commercialCourts: {
    baselineDays: 30,
    absoluteForfeitureDays: 120,
    efilingMaxMbAppellate: 25,
    efilingMaxMbHighCourt: 50,
  },
  tax: {
    itTransitionStartYear: 2026,
    itAppealPreDepositPct: 20,
    gstSec74aStartYear: 2024,
    gstFirstAppealPreDepositPct: 10,
    gstPreDepositGstatPct: 20,
  },
  fcra: {
    adminCapPct: 20,
    subGrantingAllowed: false,
    primaryBankName: "SBI New Delhi Main Branch (11, Sansad Marg)",
  },
  mca: {
    secretarialAuditPaidUpCr: 50,
    secretarialAuditTurnoverCr: 250,
    internalAuditPaidUpCr: 50,
    internalAuditTurnoverCr: 200,
    csrTurnoverCr: 1000,
  },
  scheduleSourceRefs: ["IN_JURISDICTION_PACK_DEFAULT"],
};

export const IN_JURISDICTION_PACK: JurisdictionPack = {
  code: "IN",
  name: "India",
  legalSystem: "Common Law + Statutory Codes",
  currencyCode: "INR",
  defaultTimezone: "Asia/Kolkata",
  dataResidencyRegion: "ap-south-1",
  courtHierarchy: [
    "Supreme Court of India",
    "High Courts (25)",
    "District & Sessions / Commercial Courts / Magistrate Courts",
    "Consumer Commissions (DCDRC / SCDRC / NCDRC via e-Jagriti)",
    "Tribunals (ITAT, NCLT, NCLAT, CESTAT, DRT, SAT)",
  ],
  ethicsPolicy: {
    allowPaidRanking: false,
    allowStarRatings: false,
    allowLeadBidding: false,
    allowReferralCommission: false,
    directorySortMode: "neutral_rotating_deterministic",
    advocateProfileSchema: "bci_5_particulars_only",
    prohibitedApiFields: PROHIBITED_IN_ETHICS_FIELDS,
  },
  defaultSchedules: DEFAULT_IN_RATE_SCHEDULES,
};

export function getJurisdictionPack(code = "IN"): JurisdictionPack {
  if (code.toUpperCase() === "IN") {
    return IN_JURISDICTION_PACK;
  }
  throw new Error(`Unsupported jurisdiction pack: ${code}`);
}

/**
 * Recursively detects prohibited solicitation/ranking fields required to fail
 * CI/CD and runtime serialization gates for India ('IN') directory/Q&A endpoints.
 */
export function findProhibitedEthicsFields(
  value: unknown,
  jurisdictionCode = "IN",
  pathPrefix = ""
): string[] {
  const pack = getJurisdictionPack(jurisdictionCode);
  const prohibited = new Set(pack.ethicsPolicy.prohibitedApiFields);
  const violations: string[] = [];

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      violations.push(
        ...findProhibitedEthicsFields(item, jurisdictionCode, `${pathPrefix}[${index}]`)
      );
    });
    return violations;
  }

  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      const nextPath = pathPrefix ? `${pathPrefix}.${key}` : key;
      if (prohibited.has(key)) {
        violations.push(nextPath);
      }
      violations.push(...findProhibitedEthicsFields(nested, jurisdictionCode, nextPath));
    }
  }

  return violations;
}

export function assertNoProhibitedEthicsFields(value: unknown, jurisdictionCode = "IN"): void {
  const violations = findProhibitedEthicsFields(value, jurisdictionCode);
  if (violations.length > 0) {
    throw new Error(
      `JurisdictionEthicsPolicy (${jurisdictionCode}) violation: prohibited field(s) detected: ${violations.join(", ")}`
    );
  }
}

export function stripProhibitedEthicsFields<T>(value: T, jurisdictionCode = "IN"): T {
  const pack = getJurisdictionPack(jurisdictionCode);
  const prohibited = new Set(pack.ethicsPolicy.prohibitedApiFields);

  if (Array.isArray(value)) {
    return value.map((item) => stripProhibitedEthicsFields(item, jurisdictionCode)) as unknown as T;
  }

  if (value && typeof value === "object") {
    const cleaned: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (!prohibited.has(key)) {
        cleaned[key] = stripProhibitedEthicsFields(nested, jurisdictionCode);
      }
    }
    return cleaned as T;
  }

  return value;
}
