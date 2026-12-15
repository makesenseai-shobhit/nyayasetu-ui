import type { Pool, PoolClient } from "pg";
import {
  DEFAULT_IN_RATE_SCHEDULES,
  getJurisdictionPack,
  type CpaFeeSlab,
  type DeterministicScheduleBundle,
} from "@/config/jurisdiction-pack";

export interface RateScheduleRow {
  id: number;
  schedule_domain: string;
  rule_code: string;
  effective_period: string;
  system_period: string;
  parameters_json: Record<string, unknown>;
  source_ref_id: string;
}

type Queryable = Pick<Pool | PoolClient, "query">;

function cloneDefaults(): DeterministicScheduleBundle {
  return structuredClone(DEFAULT_IN_RATE_SCHEDULES);
}

export function buildScheduleBundleFromRows(
  rows: Array<Pick<RateScheduleRow, "rule_code" | "parameters_json" | "source_ref_id">>,
  jurisdictionCode = "IN"
): DeterministicScheduleBundle {
  const pack = getJurisdictionPack(jurisdictionCode);
  const bundle: DeterministicScheduleBundle = structuredClone(pack.defaultSchedules);
  const refs: string[] = [];

  for (const row of rows) {
    const params = row.parameters_json ?? {};
    if (row.source_ref_id) refs.push(row.source_ref_id);

    switch (row.rule_code) {
      case "CPA_2019_FORUM_AND_FEES": {
        if (typeof params.limitationYears === "number") {
          bundle.cpa.limitationYears = params.limitationYears;
        }
        if (typeof params.dcdrcMaxInr === "number") {
          bundle.cpa.dcdrcMaxInr = params.dcdrcMaxInr;
        }
        if (typeof params.scdrMaxInr === "number") {
          bundle.cpa.scdrMaxInr = params.scdrMaxInr;
        }
        if (Array.isArray(params.feeSlabs)) {
          bundle.cpa.feeSlabs = params.feeSlabs.filter(
            (s): s is CpaFeeSlab =>
              Boolean(s) &&
              typeof s === "object" &&
              typeof (s as CpaFeeSlab).feeInr === "number" &&
              ((s as CpaFeeSlab).maxInr === null || typeof (s as CpaFeeSlab).maxInr === "number")
          );
        }
        break;
      }
      case "BNSS_531_CUTOFF": {
        if (typeof params.cutoffDate === "string") {
          bundle.criminal.cutoffDate = params.cutoffDate;
        }
        break;
      }
      case "NI_138_TIMELINES": {
        if (typeof params.demandNoticeDays === "number") {
          bundle.criminal.ni138DemandNoticeDays = params.demandNoticeDays;
        }
        if (typeof params.drawerCureDays === "number") {
          bundle.criminal.ni138DrawerCureDays = params.drawerCureDays;
        }
        if (typeof params.complaintFilingDays === "number") {
          bundle.criminal.ni138ComplaintFilingDays = params.complaintFilingDays;
        }
        break;
      }
      case "CCA_12A_AND_120D": {
        if (typeof params.baselineDays === "number") {
          bundle.commercialCourts.baselineDays = params.baselineDays;
        }
        if (typeof params.absoluteForfeitureDays === "number") {
          bundle.commercialCourts.absoluteForfeitureDays = params.absoluteForfeitureDays;
        }
        if (typeof params.efilingMaxMbAppellate === "number") {
          bundle.commercialCourts.efilingMaxMbAppellate = params.efilingMaxMbAppellate;
        }
        if (typeof params.efilingMaxMbHighCourt === "number") {
          bundle.commercialCourts.efilingMaxMbHighCourt = params.efilingMaxMbHighCourt;
        }
        break;
      }
      case "IT_REGIME_TRANSITION": {
        if (typeof params.transitionStartYear === "number") {
          bundle.tax.itTransitionStartYear = params.transitionStartYear;
        }
        if (typeof params.firstAppealPreDepositPct === "number") {
          bundle.tax.itAppealPreDepositPct = params.firstAppealPreDepositPct;
        }
        break;
      }
      case "GST_DEMAND_FRAMEWORK": {
        if (typeof params.sec74aStartYear === "number") {
          bundle.tax.gstSec74aStartYear = params.sec74aStartYear;
        }
        if (typeof params.firstAppealPreDepositPct === "number") {
          bundle.tax.gstFirstAppealPreDepositPct = params.firstAppealPreDepositPct;
        }
        if (typeof params.gstatPreDepositPct === "number") {
          bundle.tax.gstPreDepositGstatPct = params.gstatPreDepositPct;
        }
        break;
      }
      case "FCRA_ADMIN_EXPENSE_CAP": {
        if (typeof params.adminCapPct === "number") {
          bundle.fcra.adminCapPct = params.adminCapPct;
        }
        if (typeof params.subGrantingAllowed === "boolean") {
          bundle.fcra.subGrantingAllowed = params.subGrantingAllowed;
        }
        if (typeof params.primaryBankName === "string") {
          bundle.fcra.primaryBankName = params.primaryBankName;
        }
        break;
      }
      case "COMPANIES_ACT_THRESHOLDS": {
        if (typeof params.secretarialAuditPaidUpCr === "number") {
          bundle.mca.secretarialAuditPaidUpCr = params.secretarialAuditPaidUpCr;
        }
        if (typeof params.secretarialAuditTurnoverCr === "number") {
          bundle.mca.secretarialAuditTurnoverCr = params.secretarialAuditTurnoverCr;
        }
        if (typeof params.internalAuditPaidUpCr === "number") {
          bundle.mca.internalAuditPaidUpCr = params.internalAuditPaidUpCr;
        }
        if (typeof params.internalAuditTurnoverCr === "number") {
          bundle.mca.internalAuditTurnoverCr = params.internalAuditTurnoverCr;
        }
        if (typeof params.csrTurnoverCr === "number") {
          bundle.mca.csrTurnoverCr = params.csrTurnoverCr;
        }
        break;
      }
    }
  }

  if (refs.length > 0) {
    bundle.scheduleSourceRefs = Array.from(new Set(refs));
  }
  return bundle;
}

export async function loadActiveRateSchedules(
  db: Queryable,
  anchorDate: string,
  systemAt = new Date().toISOString(),
  jurisdictionCode = "IN"
): Promise<{
  bundle: DeterministicScheduleBundle;
  rows: RateScheduleRow[];
}> {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(anchorDate)
    ? anchorDate
    : new Date().toISOString().slice(0, 10);

  try {
    const res = await db.query<RateScheduleRow>(
      `SELECT id, schedule_domain, rule_code,
              effective_period::text AS effective_period,
              system_period::text AS system_period,
              parameters_json, source_ref_id
       FROM public.rate_schedules_scd2
       WHERE effective_period @> $1::date
         AND system_period @> $2::timestamptz
       ORDER BY id ASC`,
      [safeDate, systemAt]
    );
    return {
      bundle: res.rows.length > 0 ? buildScheduleBundleFromRows(res.rows, jurisdictionCode) : cloneDefaults(),
      rows: res.rows,
    };
  } catch {
    return {
      bundle: cloneDefaults(),
      rows: [],
    };
  }
}
