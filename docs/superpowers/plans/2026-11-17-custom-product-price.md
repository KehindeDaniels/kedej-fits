# Custom Product Price Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a rate-card product carry an optional complete-outfit price that must sit between its tier's rate and just under the next tier's rate.

**Architecture:** A nullable `products.custom_price` column. `resolveProductPricing` validates it against the rate card and puts it on `ProductPricing.customFull` only when in range. One helper, `piecePrice`, prices a product for (tier, service); every product-price consumer uses it instead of `garmentsPrice(pricing.garments, …)`. Admin forms validate on the server with the same range helper.

**Tech Stack:** Next.js 16 (read `node_modules/next/dist/docs/` before touching framework APIs), React 19, Supabase, zod 4, Node 24 built-in test runner (native TS type stripping).

**Spec:** `docs/superpowers/specs/2026-11-17-custom-product-price-design.md`

## Global Constraints

- Custom price applies to **complete outfit (`full`) only**; sewing-only always uses the rate card.
- Range: min = `garmentsPrice(garments, tier, "full")`; max = next tier (in `TIER_IDS` order) full price − 1; no next-tier price (e.g. Gold) → no max.
- No changes to existing public site wording. New admin copy only: label `CUSTOM PRICE (COMPLETE OUTFIT)`, hint `Optional · ₦195,000 – ₦299,999` or `Optional · ₦300,000 or more`.
- Server error copy: `Custom price must be between ₦195,000 and ₦299,999.` / `Custom price must be ₦300,000 or more.` (numbers via `formatNaira`).
- Out-of-range stored value → ignored everywhere public (rate-card price shown); never clamped.
- Site must keep working before the migration is applied (existing pattern: Postgres `42703` / PostgREST `PGRST204` fallbacks).
- UI values only from existing classes/tokens (`FIELD`, `LABEL`, existing Tailwind classes in the file) — no new hex/px/durations.

## Review Focus

- Product whose tier changes Silver→Gold while keeping an old custom price → save rejected with the Gold range message (Task 4 test via `customPriceError`).
- Multi-garment piece (suit + waistcoat) → range uses summed rates (Task 1 test).
- Garment with no next-tier full price → no max (Task 1 test).
- Rate card lowered after save so custom price is now above max → public price falls back to rate (Task 1 `resolveProductPricing` test).
- Migration not applied → product links still load, rate-card pricing still works (Task 2 manual check).

---

### Task 1: Pricing helpers + test runner

**Files:**
- Modify: `src/lib/pricing.ts`
- Create: `tests/pricing.test.ts`
- Modify: `package.json` (add `"test": "node --test tests/"`)
- Modify: `tsconfig.json` (add `"tests"` to `exclude` — tests import `../src/lib/pricing.ts` with the extension)

**Interfaces — Produces:**
- `ProductPricing.customFull?: number`
- `customPriceRange(garments: RateCardItem[], tier: TierId): { min: number; max?: number } | undefined`
- `customPriceError(garments: RateCardItem[], tier: TierId, price: number): string | undefined` — copy from Global Constraints; `undefined` when valid; `"This piece has no complete-outfit price to customise."` when no range.
- `piecePrice(pricing: ProductPricing, tier: TierId, mode: ServiceMode): number | undefined` — `customFull` when `mode === "full"` and `tier === pricing.tiers[0].id` and set; else `garmentsPrice`.
- `resolveProductPricing(links: { garments; tiers; addOns; customPrice?: number | null }, …)` — sets `customFull` only when `customPriceError` returns undefined for the resolved tier.
- `buildQuote`, `startingPrice`, `priceRange` switch to `piecePrice`.

- [ ] **Step 1: Write failing tests** in `tests/pricing.test.ts` (`node:test`, `node:assert/strict`), using fixtures from the live rate card (`kaftan-three-piece` full 110000/195000/300000; `suit` 120000/180000/210000; `waistcoat` 25000/40000/45000):
  - `customPriceRange([kaftan3], "silver")` → `{ min: 195000, max: 299999 }`
  - `customPriceRange([kaftan3], "gold")` → `{ min: 300000 }` (no `max`)
  - `customPriceRange([suit, waistcoat], "silver")` → `{ min: 220000, max: 254999 }`
  - `customPriceError([kaftan3], "silver", 194999)` → `"Custom price must be between ₦195,000 and ₦299,999."`; `300000` → same; `250000` → `undefined`
  - `customPriceError([kaftan3], "gold", 299999)` → `"Custom price must be ₦300,000 or more."`
  - `resolveProductPricing({ garments: ["kaftan-three-piece"], tiers: ["silver"], addOns: [], customPrice: 250000 }, items, tiers)` → `customFull === 250000`; `piecePrice(p, "silver", "full") === 250000`; `piecePrice(p, "silver", "sewing") === 115000`
  - same with `customPrice: 350000` → `customFull === undefined`, `piecePrice(…,"full") === 195000`
  - `buildQuote(p, "silver", "full", [], 2).total === 500000`
- [ ] **Step 2:** `npm test` → FAIL (exports missing).
- [ ] **Step 3:** Implement the interfaces above in `src/lib/pricing.ts`; update the file header comment to mention the custom price.
- [ ] **Step 4:** `npm test` → all PASS; `npx tsc --noEmit` → no errors.
- [ ] **Step 5:** Commit `feat(pricing): custom complete-outfit price within tier range`.

### Task 2: Migration + loading the custom price

**Files:**
- Create: `supabase/migrations/20261117090000_custom_price.sql` — `alter table public.products add column custom_price integer check (custom_price >= 0);` with a comment pointing to the spec.
- Modify: `src/lib/data/pricing.ts` `getProductPriceLinks` — select `custom_price` too; on error `42703` retry the old select; map to `customPrice: row.custom_price ?? null`.
- Modify: `src/lib/admin/catalogue.ts` — `AdminProduct.customPrice: number | null` (default `null`), loaded in `withPriceLinks` with the same retry.
- Modify: `src/lib/data/catalogue.ts:147` — passes links through unchanged (type now includes `customPrice`).

**Interfaces — Consumes:** Task 1 `resolveProductPricing` links shape. **Produces:** `AdminProduct.customPrice`.

- [ ] **Step 1:** Write migration and loader changes.
- [ ] **Step 2:** `npx tsc --noEmit` and `npm run lint` → clean.
- [ ] **Step 3:** Manual: with the migration **not** applied, `npm run dev`, open a rate-card product page → price shows as before.
- [ ] **Step 4:** Commit `feat(pricing): store and load custom_price`.

### Task 3: Public consumers use `piecePrice`

**Files:**
- Modify: `src/lib/data/catalogue-utils.ts` `servicePrices` → `piecePrice(p, tier, mode)`
- Modify: `src/components/product/use-service-mode.ts` `price` → `piecePrice(pricing, tier, mode)` (`offers` may keep `garmentsPrice`)
- Modify: `src/lib/pricing-explorer.ts` `offeringsFor` → `piecePrice(pricing, t.id, service)`; tier-card rates (`rateClaim`) stay plain rate card. A custom-priced piece's offering is above the rate, so `rateClaim` correctly returns `"Base rate"` unless another piece sits at the rate — no change needed there.

**Interfaces — Consumes:** `piecePrice` (Task 1).

- [ ] **Step 1:** Make the three edits.
- [ ] **Step 2:** `npm test`, `npx tsc --noEmit`, `npm run lint` → clean.
- [ ] **Step 3:** Commit `feat(pricing): show custom price on product, explorer and cards`.

### Task 4: Admin — form field, Quick add, validation, list flag

**Files:**
- Modify: `src/app/admin/(panel)/products/product-form.tsx` `PricingFields` — after the tier chips, an input `name="customPrice"` (`inputMode="numeric"`, `FIELD tabular-nums`), label/hint per Global Constraints, hint computed live from `customPriceRange(chosen, tier)`; shown only when a tier is chosen; `defaultValue={product?.customPrice ?? ""}`.
- Modify: `src/app/admin/(panel)/products/quick/quick-add-form.tsx` — same field (state `customPrice`), shown price preview uses it when filled; sent as `customPrice` in the `quickAddProduct` input.
- Modify: `src/app/admin/(panel)/catalogue-actions.ts`:
  - parse `customPrice` like `price` (strip `₦ , space`, digits only, empty → `null`).
  - `saveProduct`: when garments chosen and `customPrice != null`, load `getRateCard()`, resolve garment items, return `{ error: customPriceError(...) }` if any. Garments empty → force `null`.
  - `savePricing` writes `custom_price`; on `42703`/`PGRST204` retry without it; if `custom_price` was non-null, return `"Saved, but the custom price needs the custom-price migration applied first."`.
  - `quickSchema`: `customPrice: z.number().int().min(0).nullable()`; validate with `customPriceError` after the garments check; insert `custom_price` (same missing-column retry).
- Modify: `src/app/admin/(panel)/products/page.tsx` `priceLabel` — custom in range: `Rate card · ${formatPrice(custom)} (custom)`; stored but out of range: append ` · custom price out of range`.

**Interfaces — Consumes:** `customPriceRange`, `customPriceError`, `resolveProductPricing` (Task 1); `AdminProduct.customPrice` (Task 2).

- [ ] **Step 1:** Implement the edits.
- [ ] **Step 2:** `npm test`, `npx tsc --noEmit`, `npm run lint` → clean.
- [ ] **Step 3:** Manual, after applying the migration: edit a Silver three-piece-kaftan piece → hint reads `Optional · ₦195,000 – ₦299,999`; save `194999` → error message from Global Constraints; save `250000` → product page, WhatsApp message and `/pricing` show ₦250,000 for complete outfit and ₦115,000 sewing only; switch tier to Gold and save → Gold error; clear field → ₦195,000 again.
- [ ] **Step 4:** Commit `feat(admin): custom price field with tier-range validation`.
