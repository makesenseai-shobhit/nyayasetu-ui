import { describe, expect, it } from "vitest";
import { runCsFcraThresholdAudit } from "@/lib/deterministic-engines";
import {
  buildScheduleBundleFromRows,
  loadActiveRateSchedules,
} from "@/lib/rate-schedules";

describe("Bitemporal SCD Type 2 rate schedule resolution", () => {
  it("applies pre-2020 50% FCRA cap and permits sub-grants when historical schedule is active", () => {
    const bundle = buildScheduleBundleFromRows([
      {
        rule_code: "FCRA_ADMIN_EXPENSE_CAP",
        source_ref_id: "POC_SEED_RATE_FCRA_PRE2020",
        parameters_json: {
          adminCapPct: 50,
          subGrantingAllowed: true,
          primaryBankName: "Designated FCRA Bank Account (Pre-2020 Amendment)",
        },
      },
    ]);

    const res = runCsFcraThresholdAudit(
      {
        foreignReceiptsInr: 1_000_000,
        adminExpenseInr: 350_000,
        plannedSubGrantInr: 50_000,
        paidUpCapitalCr: 10,
        turnoverCr: 20,
        transactionDate: "2019-06-15",
      },
      bundle
    );

    expect(String(res.deterministicOutput["FCRA Administrative Expense Ratio"])).toContain(
      "Compliant (35% vs 50% limit)"
    );
    expect(String(res.deterministicOutput["Sub-Granting Compliance"])).toContain("Allowed");
    expect(res.sourceRefs).toContain("POC_SEED_RATE_FCRA_PRE2020");
  });

  it("queries active schedules with (validAt, systemAt) parameters and falls back cleanly on DB failure", async () => {
    const capturedQueries: Array<{ text: string; values: unknown[] }> = [];
    const mockDb = {
      async query(text: string, values?: unknown[]) {
        capturedQueries.push({ text, values: values ?? [] });
        return {
          rows: [
            {
              id: 1,
              schedule_domain: "TAX_REGIME",
              rule_code: "GST_DEMAND_FRAMEWORK",
              effective_period: "[2024-04-01,)",
              system_period: "[2024-08-16 00:00:00+00,)",
              parameters_json: {
                sec74aStartYear: 2024,
                firstAppealPreDepositPct: 10,
                gstatPreDepositPct: 20,
              },
              source_ref_id: "POC_SEED_RATE_GST_74A",
            },
          ],
        };
      },
    };

    const result = await loadActiveRateSchedules(
      mockDb as never,
      "2024-05-01",
      "2024-09-01T00:00:00.000Z"
    );
    expect(capturedQueries[0].values).toEqual(["2024-05-01", "2024-09-01T00:00:00.000Z"]);
    expect(result.bundle.scheduleSourceRefs).toEqual(["POC_SEED_RATE_GST_74A"]);

    const failingDb = {
      async query() {
        throw new Error("Connection closed");
      },
    };
    const fallback = await loadActiveRateSchedules(failingDb as never, "2024-05-01");
    expect(fallback.rows).toEqual([]);
    expect(fallback.bundle.scheduleSourceRefs).toContain("IN_JURISDICTION_PACK_DEFAULT");
  });
});
