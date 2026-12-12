import { describe, expect, it } from "vitest";
import {
  ROYALE_TIERS,
  ROYALE_TIER_IDS,
  ROYALE_DEPOSIT_SHARE,
  ROYALE_PLANNING_FX_NGN,
  getRoyaleTier,
  formatRoyaleNgnIllustration,
  formatRoyaleUsd,
} from "../src/lib/royale-collections";

describe("DREAMZ Royale public commission promises", () => {
  it("has the four proposed prices with no silently added tier", () => {
    expect(ROYALE_TIERS.map(tier => tier.priceUsd)).toEqual([1500, 5000, 25000, 100000]);
    expect(ROYALE_TIER_IDS).toEqual(["origin", "atelier", "royale", "legacy"]);
  });
  it("gives every tier a multi-product scope and clear exclusions", () => {
    for (const tier of ROYALE_TIERS) {
      expect(tier.inclusions.length).toBeGreaterThanOrEqual(4);
      expect(tier.limitations.length).toBeGreaterThan(50);
      expect(tier.hide.length).toBeGreaterThan(40);
      expect(tier.hideDetails.length).toBeGreaterThan(30);
      expect(tier.recipients.length).toBeGreaterThan(12);
      expect(tier.delivery).toMatch(/days/);
      expect(tier.priceUsd * ROYALE_DEPOSIT_SHARE).toBeGreaterThan(0);
    }
  });
  it("shows dollar prices and explicitly illustrative Nigerian conversions", () => {
    expect(ROYALE_PLANNING_FX_NGN).toBe(1500);
    expect(formatRoyaleUsd(25000)).toBe("$25,000");
    expect(formatRoyaleNgnIllustration(1500)).toContain("2,250,000");
    expect(formatRoyaleNgnIllustration(100000)).toContain("150,000,000");
  });
  it("finds only allowed tier identities", () => {
    expect(getRoyaleTier("royale")?.priceUsd).toBe(25000);
    expect(getRoyaleTier("elephant")).toBeUndefined();
    expect(getRoyaleTier(undefined)).toBeUndefined();
  });
});
