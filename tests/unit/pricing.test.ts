import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildQuote,
  customPriceError,
  customPriceRange,
  piecePrice,
  resolveProductPricing,
  type PriceTier,
  type RateCardItem,
  type TierId,
} from "../../src/lib/pricing.ts";

// Fixtures from the owner's live rate card (supabase/migrations/20261112090000_pricing.sql).
function item(
  slug: string,
  full: [number, number, number],
  sewing: [number | null, number | null, number | null] = [null, null, null],
  sortOrder = 0,
): RateCardItem {
  const tiers = (v: (number | null)[]) =>
    Object.fromEntries(
      (["bronze", "silver", "gold"] as const).flatMap((t, i) => (v[i] == null ? [] : [[t, v[i]]])),
    );
  return {
    slug,
    name: slug,
    section: "",
    description: "",
    prices: { full: tiers(full), sewing: tiers(sewing) },
    labels: {},
    sortOrder,
  };
}

const kaftan3 = item("kaftan-three-piece", [110000, 195000, 300000], [55000, 115000, 175000]);
const suit = item("suit", [120000, 180000, 210000]);
const waistcoat = item("waistcoat", [25000, 40000, 45000]);
const items = [kaftan3, suit, waistcoat];

const tier = (id: TierId, sortOrder: number, featured = false): PriceTier => ({
  id,
  name: id[0].toUpperCase() + id.slice(1),
  tagline: "",
  description: "",
  inclusions: [],
  sewingDescription: "",
  sewingInclusions: [],
  featured,
  sortOrder,
});
const tiers = [tier("bronze", 1), tier("silver", 2, true), tier("gold", 3)];

test("range runs from the tier rate to just under the next tier", () => {
  assert.deepEqual(customPriceRange([kaftan3], "silver"), { min: 195000, max: 299999 });
});

test("gold has no upper limit", () => {
  assert.deepEqual(customPriceRange([kaftan3], "gold"), { min: 300000 });
});

test("multi-garment pieces use the summed rates", () => {
  assert.deepEqual(customPriceRange([suit, waistcoat], "silver"), { min: 220000, max: 254999 });
});

test("customPriceError rejects prices outside the range", () => {
  assert.equal(
    customPriceError([kaftan3], "silver", 194999),
    "Custom price must be between ₦195,000 and ₦299,999.",
  );
  assert.equal(
    customPriceError([kaftan3], "silver", 300000),
    "Custom price must be between ₦195,000 and ₦299,999.",
  );
  assert.equal(customPriceError([kaftan3], "silver", 250000), undefined);
  assert.equal(customPriceError([kaftan3], "gold", 299999), "Custom price must be ₦300,000 or more.");
});

test("an in-range custom price prices the complete outfit only", () => {
  const p = resolveProductPricing(
    { garments: ["kaftan-three-piece"], tiers: ["silver"], addOns: [], customPrice: 250000 },
    items,
    tiers,
  )!;
  assert.equal(p.customFull, 250000);
  assert.equal(piecePrice(p, "silver", "full"), 250000);
  assert.equal(piecePrice(p, "silver", "sewing"), 115000);
  assert.equal(buildQuote("Slate Grand Agbada", p, "silver", "full", [], 2)!.total, 500000);
});

test("an out-of-range custom price is ignored, never clamped", () => {
  const p = resolveProductPricing(
    { garments: ["kaftan-three-piece"], tiers: ["silver"], addOns: [], customPrice: 350000 },
    items,
    tiers,
  )!;
  assert.equal(p.customFull, undefined);
  assert.equal(piecePrice(p, "silver", "full"), 195000);
});

test("a piece with no complete-outfit price has no custom range", () => {
  const sewingOnly: RateCardItem = { ...kaftan3, slug: "sewing-only", prices: { full: {}, sewing: kaftan3.prices.sewing } };
  assert.equal(customPriceRange([sewingOnly], "silver"), undefined);
  assert.equal(customPriceRange([], "silver"), undefined);
});
