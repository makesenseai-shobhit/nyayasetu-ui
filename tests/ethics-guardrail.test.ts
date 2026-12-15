import { describe, expect, it } from "vitest";
import {
  PROHIBITED_IN_ETHICS_FIELDS,
  assertNoProhibitedEthicsFields,
  findProhibitedEthicsFields,
  getJurisdictionPack,
  stripProhibitedEthicsFields,
} from "@/config/jurisdiction-pack";

describe("JurisdictionEthicsPolicy (IN) CI/CD Guardrails — NFR 9.2", () => {
  it("hard-enforces BCI Rule 36 / ICAI / ICSI anti-solicitation settings for IN", () => {
    const pack = getJurisdictionPack("IN");
    expect(pack.dataResidencyRegion).toBe("ap-south-1");
    expect(pack.ethicsPolicy.allowPaidRanking).toBe(false);
    expect(pack.ethicsPolicy.allowStarRatings).toBe(false);
    expect(pack.ethicsPolicy.allowLeadBidding).toBe(false);
    expect(pack.ethicsPolicy.allowReferralCommission).toBe(false);
    expect(pack.ethicsPolicy.directorySortMode).toBe("neutral_rotating_deterministic");
    expect(pack.ethicsPolicy.advocateProfileSchema).toBe("bci_5_particulars_only");
    expect(pack.ethicsPolicy.prohibitedApiFields).toEqual(PROHIBITED_IN_ETHICS_FIELDS);
  });

  it("detects and throws if any prohibited field appears anywhere in a directory or Q&A payload", () => {
    const violatingPayload = {
      professionals: [
        {
          id: "prof-1",
          fullName: "Adv. Meera Iyer",
          barEnrolmentNumber: "MAH/1234/2018",
          star_rating: 4.9,
          meta: { is_sponsored: true, win_rate: 0.92 },
        },
      ],
    };

    const violations = findProhibitedEthicsFields(violatingPayload, "IN");
    expect(violations).toEqual([
      "professionals[0].star_rating",
      "professionals[0].meta.is_sponsored",
      "professionals[0].meta.win_rate",
    ]);
    expect(() => assertNoProhibitedEthicsFields(violatingPayload, "IN")).toThrow(
      /JurisdictionEthicsPolicy \(IN\) violation/
    );
  });

  it("strips prohibited keys cleanly while preserving factual 5-particulars fields", () => {
    const raw = {
      name: "CA Rajesh Kulkarni",
      icaiMembershipNumber: "123456",
      practiceAreas: ["GST", "Income Tax"],
      review_count: 42,
      boost_score: 100,
      referral_fee: 0.15,
    };
    const sanitized = stripProhibitedEthicsFields(raw, "IN");
    expect(sanitized).toEqual({
      name: "CA Rajesh Kulkarni",
      icaiMembershipNumber: "123456",
      practiceAreas: ["GST", "Income Tax"],
    });
    expect(() => assertNoProhibitedEthicsFields(sanitized, "IN")).not.toThrow();
  });
});
