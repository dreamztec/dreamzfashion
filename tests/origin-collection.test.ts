import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { ORIGIN_ITEMS, ORIGIN_CONTENTS, ORIGIN_BOOT_SKU } from "../src/lib/origin-collection";
import { BOOT_PRICE_KOBO, BOOT_PACKAGE_PRICE_KOBO } from "../src/lib/display-prices";
describe("Origin collection offer", () => {
  it("includes exactly six named pieces with supplied images", () => {
    expect(ORIGIN_BOOT_SKU).toBe("DFK-FTW-001");
    expect(ORIGIN_CONTENTS).toEqual(["Boot of Many Colours","Slide of Many Colours","Belt of Many Colours","Bracelet of Many Colours","Purse of Many Colours","Wallet of Many Colours"]);
    expect(new Set(ORIGIN_ITEMS.map(i => i.image)).size).toBe(6);
    for (const item of ORIGIN_ITEMS) expect(existsSync("public" + item.image)).toBe(true);
  });
  it("retains a single catalogue price for all six pieces", () => {
    expect(BOOT_PRICE_KOBO).toBe(225000000);
    expect(BOOT_PACKAGE_PRICE_KOBO).toBe(BOOT_PRICE_KOBO);
  });
});
