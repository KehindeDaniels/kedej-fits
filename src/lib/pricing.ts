/*
 * Pricing — pure helpers, safe for client components.
 *
 * Every price on the site is derived from the owner's rate card:
 *
 *   price = Σ rate-card garments at the chosen tier and service
 *         + Σ chosen add-ons at the same tier
 *
 * so a product page, the pricing page and the WhatsApp message can never
 * disagree. Nothing here invents a number: a tier or service the rate card
 * leaves blank is simply not offered.
 *
 * A piece may carry its own complete-outfit price (`customFull`), but only
 * inside its tier's range: from the tier's rate up to just under the next
 * tier's rate (no ceiling above Gold). One out of range is ignored, never
 * clamped. Sewing only is always the rate card.
 */

export const TIER_IDS = ["bronze", "silver", "gold"] as const;
export type TierId = (typeof TIER_IDS)[number];
export type ServiceMode = "full" | "sewing";

export const SERVICE_LABEL: Record<ServiceMode, string> = {
  full: "Complete outfit",
  sewing: "Sewing only",
};
export const SERVICE_HINT: Record<ServiceMode, string> = {
  full: "We source the fabric and tailor it",
  sewing: "You bring the fabric, we tailor it",
};

export interface PriceTier {
  id: TierId;
  name: string;
  tagline: string;
  /** Empty until the owner writes it — hidden when empty. Complete outfit. */
  description: string;
  inclusions: string[];
  /**
   * Sewing-only copy. Kept separate because the customer brings the fabric:
   * a complete-outfit inclusion like "premium fabric" must never show here.
   */
  sewingDescription: string;
  sewingInclusions: string[];
  featured: boolean;
  sortOrder: number;
}

export type TierPrices = Partial<Record<TierId, number>>;

export interface RateCardItem {
  slug: string;
  name: string;
  section: string;
  description: string;
  prices: Record<ServiceMode, TierPrices>;
  /** Per-tier name for items that differ by tier (e.g. the shirt fabric). */
  labels: Partial<Record<TierId, string>>;
  sortOrder: number;
}

export interface RateCard {
  tiers: PriceTier[];
  items: RateCardItem[];
}

/** A product's link to the rate card, resolved. */
export interface ProductPricing {
  /** Tiers this piece can be made in that the rate card prices, in display order. */
  tiers: PriceTier[];
  garments: RateCardItem[];
  addOns: RateCardItem[];
  /** The piece's own complete-outfit price — set only when inside its tier's range. */
  customFull?: number;
}

export interface QuoteLine {
  label: string;
  detail?: string;
  amount: number;
}

export interface Quote {
  lines: QuoteLine[];
  /** One piece, before quantity. */
  unit: number;
  quantity: number;
  total: number;
}

export function isTierId(v: unknown): v is TierId {
  return typeof v === "string" && (TIER_IDS as readonly string[]).includes(v);
}

export function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

/** Sum of the garments at a tier and service, or undefined if any is not offered. */
export function garmentsPrice(
  items: RateCardItem[],
  tier: TierId,
  mode: ServiceMode,
): number | undefined {
  if (items.length === 0) return undefined;
  let sum = 0;
  for (const item of items) {
    const price = item.prices[mode][tier];
    if (price == null) return undefined;
    sum += price;
  }
  return sum;
}

/**
 * The complete-outfit prices a piece in this tier may be given: from the
 * tier's rate up to just under the next tier's. No next tier → no ceiling.
 */
export function customPriceRange(
  garments: RateCardItem[],
  tier: TierId,
): { min: number; max?: number } | undefined {
  const min = garmentsPrice(garments, tier, "full");
  if (min == null) return undefined;
  const next = TIER_IDS.slice(TIER_IDS.indexOf(tier) + 1)
    .map((t) => garmentsPrice(garments, t, "full"))
    .find((p) => p != null);
  return next != null && next > min ? { min, max: next - 1 } : { min };
}

/** Why a custom price can't be used, or undefined when it can. */
export function customPriceError(
  garments: RateCardItem[],
  tier: TierId,
  price: number,
): string | undefined {
  const range = customPriceRange(garments, tier);
  if (!range) return "This piece has no complete-outfit price to customise.";
  if (price >= range.min && (range.max == null || price <= range.max)) return undefined;
  return range.max == null
    ? `Custom price must be ${formatNaira(range.min)} or more.`
    : `Custom price must be between ${formatNaira(range.min)} and ${formatNaira(range.max)}.`;
}

/** What this piece costs in a tier and service — its custom price for the complete outfit, if set. */
export function piecePrice(
  pricing: ProductPricing,
  tier: TierId,
  mode: ServiceMode,
): number | undefined {
  if (mode === "full" && pricing.customFull != null && tier === pricing.tiers[0]?.id) {
    return pricing.customFull;
  }
  return garmentsPrice(pricing.garments, tier, mode);
}

export function offersService(pricing: ProductPricing, mode: ServiceMode, tier?: TierId) {
  const tiers = tier ? [tier] : pricing.tiers.map((t) => t.id);
  return tiers.some((t) => garmentsPrice(pricing.garments, t, mode) != null);
}

/** Lowest complete-outfit price across the tiers offered — the "From" price. */
export function startingPrice(pricing: ProductPricing): number | undefined {
  const prices = pricing.tiers
    .map((t) => piecePrice(pricing, t.id, "full"))
    .filter((p): p is number => p != null);
  return prices.length > 0 ? Math.min(...prices) : undefined;
}

/** The tier a product page opens on: the recommended one when offered, else the first. */
export function defaultTier(pricing: ProductPricing): TierId | undefined {
  return (pricing.tiers.find((t) => t.featured) ?? pricing.tiers[0])?.id;
}

/** Add-ons that can be priced for this tier and service. */
export function availableAddOns(pricing: ProductPricing, tier: TierId, mode: ServiceMode) {
  return pricing.addOns.filter((a) => a.prices[mode][tier] != null);
}

export function itemName(item: RateCardItem, tier: TierId) {
  const label = item.labels[tier];
  return label ? `${item.name} · ${label}` : item.name;
}

/** Most of one piece in one order; larger orders are a conversation. */
export const MAX_QUANTITY = 20;

export function clampQuantity(quantity: number) {
  return Number.isFinite(quantity) ? Math.min(MAX_QUANTITY, Math.max(1, Math.floor(quantity))) : 1;
}

/**
 * The priced breakdown of one configured piece. The first line is the piece the
 * customer chose, by name; the rate-card garments that price it are the detail
 * ("Slate Grand Agbada", made as a "Three-piece kaftan"), never the headline.
 */
export function buildQuote(
  pieceName: string,
  pricing: ProductPricing,
  tier: TierId,
  mode: ServiceMode,
  addOnSlugs: string[],
  quantity = 1,
): Quote | undefined {
  const base = piecePrice(pricing, tier, mode);
  if (base == null) return undefined;
  const tierName = pricing.tiers.find((t) => t.id === tier)?.name ?? tier;
  const lines: QuoteLine[] = [
    {
      label: pieceName,
      detail: [
        pricing.garments.map((g) => itemName(g, tier)).join(" + "),
        tierName,
        SERVICE_LABEL[mode],
      ].join(" · "),
      amount: base,
    },
  ];
  for (const addOn of availableAddOns(pricing, tier, mode)) {
    if (!addOnSlugs.includes(addOn.slug)) continue;
    lines.push({ label: itemName(addOn, tier), amount: addOn.prices[mode][tier]! });
  }
  const unit = lines.reduce((s, l) => s + l.amount, 0);
  const qty = clampQuantity(quantity);
  return { lines, unit, quantity: qty, total: unit * qty };
}

/** Resolve a product's stored links against the rate card. */
export function resolveProductPricing(
  links: { garments: string[]; tiers: string[]; addOns: string[]; customPrice?: number | null },
  rateCard: RateCardItem[],
  tiers: PriceTier[],
): ProductPricing | undefined {
  const bySlug = new Map(rateCard.map((r) => [r.slug, r]));
  const garments = links.garments.map((s) => bySlug.get(s)).filter((g): g is RateCardItem => !!g);
  if (garments.length === 0 || garments.length !== links.garments.length) return undefined;
  const allowed = tiers.filter(
    (t) =>
      links.tiers.includes(t.id) &&
      (garmentsPrice(garments, t.id, "full") != null ||
        garmentsPrice(garments, t.id, "sewing") != null),
  );
  if (allowed.length === 0) return undefined;
  // One design, one tier, one fixed price. Pieces saved before that rule may
  // still list several tiers: they show the default tier (admin's "open the
  // pricing page on this tier") until the editor assigns theirs.
  const tier = allowed.find((t) => t.featured) ?? allowed[0];
  const addOns = links.addOns
    .map((s) => bySlug.get(s))
    .filter((a): a is RateCardItem => !!a && !links.garments.includes(a.slug));
  const custom = links.customPrice;
  const customFull =
    custom != null && customPriceError(garments, tier.id, custom) == null ? custom : undefined;
  return { tiers: [tier], garments, addOns, ...(customFull != null && { customFull }) };
}

/** Rate card rows grouped under their section headings, in order. */
export function groupRateCard(items: RateCardItem[]) {
  const groups: { section: string; items: RateCardItem[] }[] = [];
  for (const item of [...items].sort((a, b) => a.sortOrder - b.sortOrder)) {
    const section = item.section || "Other";
    const group = groups.find((g) => g.section === section);
    if (group) group.items.push(item);
    else groups.push({ section, items: [item] });
  }
  return groups;
}
