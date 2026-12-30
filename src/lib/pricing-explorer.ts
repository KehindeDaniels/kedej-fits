/*
 * The guided pricing page (/pricing): category → garment type → service →
 * tier → the real catalogue pieces that match.
 *
 * Two kinds of number live here and are kept apart on purpose:
 *
 * - the **rate** — the owner's rate-card amount for a garment, service and
 *   tier. It is what a tier card shows, and only as "From" when a real,
 *   orderable piece can be had at exactly that amount (see `rateClaim`).
 * - the **offering price** — what one catalogue piece actually costs in one
 *   tier and service. It is the same number the piece's own page shows
 *   (lib/pricing.ts `piecePrice`), so the pricing page and the product
 *   page can never disagree. A piece made of more than one garment costs
 *   more than the tier's rate, and says why (`drivers`).
 *
 * Nothing here invents a price, a tier or a piece. A garment the rate card
 * prices by name rather than by tier (the shirts) is shown as named options,
 * never mapped onto Bronze / Silver / Gold; a collection the rate card does
 * not cover (e.g. Senator) is shown as its pieces at their own prices.
 *
 * Pure — safe for client components.
 */

import { slugify } from "@/lib/data/catalogue-utils";
import {
  TIER_IDS,
  isTierId,
  piecePrice,
  type PriceTier,
  type RateCardItem,
  type ServiceMode,
  type TierId,
  type TierPrices,
} from "@/lib/pricing";
import type { CatalogueImage, Collection, ProductListItem } from "@/types/catalogue";

export const SERVICES: ServiceMode[] = ["full", "sewing"];
export type TierView = "selected" | "all";

export interface ExplorerTier {
  id: TierId;
  name: string;
  tagline: string;
  /** Owner-written copy per service; empty until the owner approves it. */
  copy: Record<ServiceMode, { description: string; inclusions: string[] }>;
}

export interface NamedOption {
  label: string;
  price: number;
}

export interface GarmentType {
  id: string;
  label: string;
  description: string;
  /** Services the rate card prices for this garment, in display order. */
  services: ServiceMode[];
  rates: Record<ServiceMode, TierPrices>;
  /**
   * Set when the rate card prices this garment by name, one name per column
   * (the shirts: Akube / China New / Turkey). Shown as named options, not
   * as tiers, until the owner confirms they are tiers.
   */
  named?: NamedOption[];
}

export type Category =
  | { kind: "rated"; id: string; label: string; types: GarmentType[] }
  /** A catalogue collection the rate card has no section for. */
  | {
      kind: "collection";
      id: string;
      label: string;
      href: string;
      collectionSlug: string;
      /** Rate-card garments its pieces are priced on, if any — linked, never restated. */
      pricedOn: { category: string; type: string; label: string }[];
    };

export interface Offering {
  garmentTypeId: string;
  service: ServiceMode;
  tier: TierId;
  price: number;
  /** Why it costs more than the tier rate — the other garments in the piece. */
  drivers: string[];
}

export interface ExplorerProduct {
  id: string;
  name: string;
  href: string;
  collectionSlug: string;
  collectionName: string;
  image?: CatalogueImage;
  /** The piece's own price line, as its card shows it elsewhere on the site. */
  priceLabel: string;
  offerings: Offering[];
  /** Primary rate-card garment, when the piece is priced from the rate card. */
  garmentTypeId?: string;
  /** The catalogue piece itself, for the shared product card. */
  source: ProductListItem;
}

export interface ExplorerData {
  tiers: ExplorerTier[];
  /** The tier the page opens on (the owner's featured tier, else the middle one). */
  initialTier?: TierId;
  categories: Category[];
  products: ExplorerProduct[];
  /**
   * The catalogue holds more pieces than the page compares. Counts and "no
   * design at this price" can't be claimed then, so neither is shown.
   */
  truncated: boolean;
}

export interface Selection {
  category: string;
  type: string | null;
  service: ServiceMode;
  tier: TierId | null;
  view: TierView;
}

// ---- Building the model (server) -------------------------------------------

function isNamed(item: RateCardItem) {
  return TIER_IDS.every((t) => item.labels[t]);
}

function toGarmentType(item: RateCardItem): GarmentType {
  const services = SERVICES.filter((m) => Object.keys(item.prices[m]).length > 0);
  const named = isNamed(item)
    ? TIER_IDS.flatMap((t) => {
        const price = item.prices.full[t];
        return price == null ? [] : [{ label: item.labels[t]!, price }];
      })
    : undefined;
  return {
    id: item.slug,
    label: item.name,
    description: item.description,
    services,
    rates: item.prices,
    named,
  };
}

/** Every tier × service a piece is offered in, at the price its own page shows. */
function offeringsFor(product: ProductListItem): Offering[] {
  const pricing = product.pricing;
  if (!pricing) return [];
  const [primary, ...rest] = pricing.garments;
  const drivers = rest.map((g) => g.name);
  return pricing.tiers.flatMap((t) =>
    SERVICES.flatMap((service) => {
      const price = piecePrice(pricing, t.id, service);
      return price == null
        ? []
        : [{ garmentTypeId: primary.slug, service, tier: t.id, price, drivers }];
    }),
  );
}

export function buildExplorerData({
  tiers,
  items,
  products,
  collections,
  priceLabel,
  href,
  truncated = false,
}: {
  tiers: PriceTier[];
  items: RateCardItem[];
  products: ProductListItem[];
  collections: Collection[];
  priceLabel: (p: ProductListItem) => string;
  href: (p: ProductListItem) => string;
  truncated?: boolean;
}): ExplorerData {
  // Rate-card sections become the category tabs, in rate-card order.
  const rated: Extract<Category, { kind: "rated" }>[] = [];
  for (const item of [...items].sort((a, b) => a.sortOrder - b.sortOrder)) {
    const type = toGarmentType(item);
    if (type.services.length === 0) continue;
    const label = item.section.trim() || "Other";
    const id = slugify(label);
    const existing = rated.find((c) => c.id === id);
    if (existing) existing.types.push(type);
    else rated.push({ kind: "rated", id, label, types: [type] });
  }

  // Collections the rate card has no section for (e.g. Senator) still get a
  // tab — as their pieces at their own prices, never with invented rates.
  const productCount = new Map<string, number>();
  for (const { collection } of products) {
    productCount.set(collection.slug, (productCount.get(collection.slug) ?? 0) + 1);
  }
  const ratedIds = new Set(rated.map((c) => c.id));
  const extra: Category[] = collections
    .filter((c) => (productCount.get(c.slug) ?? 0) > 0 && !ratedIds.has(slugify(c.name)))
    .map((c) => {
      const used = new Set(
        products.filter((p) => p.collection.slug === c.slug).flatMap((p) => p.pricing?.garments[0]?.slug ?? []),
      );
      const pricedOn = rated.flatMap((cat) =>
        cat.types.filter((t) => used.has(t.id)).map((t) => ({ category: cat.id, type: t.id, label: t.label })),
      );
      return {
        kind: "collection" as const,
        id: slugify(c.name),
        label: c.name,
        href: `/collections/${c.slug}`,
        collectionSlug: c.slug,
        pricedOn,
      };
    });

  const explorerTiers: ExplorerTier[] = [...tiers]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((t) => ({
      id: t.id,
      name: t.name,
      tagline: t.tagline,
      copy: {
        full: { description: t.description, inclusions: t.inclusions },
        sewing: { description: t.sewingDescription, inclusions: t.sewingInclusions },
      },
    }));

  return {
    tiers: explorerTiers,
    initialTier: (tiers.find((t) => t.featured) ?? explorerTiers[1] ?? explorerTiers[0])?.id,
    truncated,
    categories: [...rated, ...extra],
    products: products.map((p) => {
      const offerings = offeringsFor(p);
      return {
        id: p.id,
        name: p.name,
        href: href(p),
        collectionSlug: p.collection.slug,
        collectionName: p.collection.name,
        image: [...p.media].sort((a, b) => a.sortOrder - b.sortOrder)[0],
        priceLabel: priceLabel(p),
        offerings,
        garmentTypeId: p.pricing?.garments[0]?.slug,
        source: p,
      };
    }),
  };
}

// ---- Selection (client) ----------------------------------------------------

export function findCategory(data: ExplorerData, id: string | null | undefined) {
  return data.categories.find((c) => c.id === id);
}

function defaultCategory(data: ExplorerData) {
  const rated = data.categories.filter((c) => c.kind === "rated");
  return (
    rated.find((c) => c.types.some((t) => t.id === "kaftan-two-piece")) ??
    rated.find((c) => c.id === "kaftans") ??
    rated[0] ??
    data.categories[0]
  );
}

/** Tiers the rate card prices for this garment and service, in tier order. */
export function pricedTiers(data: ExplorerData, type: GarmentType, service: ServiceMode) {
  return data.tiers.filter((t) => type.rates[service][t.id] != null);
}

/**
 * Any requested selection, made valid: unknown or unsupported values fall
 * back to the nearest supported choice, so a stale or hand-edited link still
 * lands on a real state.
 */
export function normalizeSelection(data: ExplorerData, want: Partial<Selection>): Selection | null {
  const category = findCategory(data, want.category) ?? defaultCategory(data);
  if (!category) return null;
  const view: TierView = want.view === "all" ? "all" : "selected";
  if (category.kind === "collection") {
    return { category: category.id, type: null, service: "full", tier: null, view };
  }
  const type =
    category.types.find((t) => t.id === want.type) ??
    category.types.find((t) => t.id === "kaftan-two-piece") ??
    category.types[0];
  const service = want.service && type.services.includes(want.service) ? want.service : type.services[0];
  if (type.named) return { category: category.id, type: type.id, service, tier: null, view: "all" };
  const offered = pricedTiers(data, type, service).map((t) => t.id);
  const tier =
    want.tier && offered.includes(want.tier)
      ? want.tier
      : data.initialTier && offered.includes(data.initialTier)
        ? data.initialTier
        : (offered[0] ?? null);
  return { category: category.id, type: type.id, service, tier, view };
}

export function parseSelection(search: string): Partial<Selection> {
  const q = new URLSearchParams(search);
  const service = q.get("service");
  const tier = q.get("tier");
  return {
    category: q.get("category") ?? undefined,
    type: q.get("type"),
    service: service === "sewing" || service === "sewing_only" ? "sewing" : service ? "full" : undefined,
    tier: isTierId(tier) ? tier : null,
    view: q.get("view") === "all" ? "all" : "selected",
  };
}

export function selectionQuery(sel: Selection) {
  const q = new URLSearchParams({ category: sel.category });
  if (sel.type) q.set("type", sel.type);
  if (sel.type) q.set("service", sel.service === "sewing" ? "sewing" : "complete");
  if (sel.tier) q.set("tier", sel.tier);
  if (sel.view === "all") q.set("view", "all");
  return q.toString();
}

// ---- Results ---------------------------------------------------------------

export interface ResultCard {
  product: ExplorerProduct;
  /** The matching offering (selected-tier view), or the cheapest across tiers. */
  price?: number;
  /** "From" — several tiers match and `price` is the lowest. */
  from: boolean;
  tiers: TierId[];
  drivers: string[];
}

/**
 * The pieces for a selection — one card per piece, in catalogue order. A
 * piece appears under a tier only if it is genuinely offered in that tier
 * and service; its card carries its own price, never the rate.
 */
export function matchingResults(data: ExplorerData, sel: Selection): ResultCard[] {
  const category = findCategory(data, sel.category);
  if (!category) return [];
  if (category.kind === "collection") {
    return data.products
      .filter((p) => p.collectionSlug === category.collectionSlug)
      .map((product) => ({ product, from: false, tiers: [], drivers: [] }));
  }
  const type = category.types.find((t) => t.id === sel.type);
  if (!type) return [];
  if (type.named) {
    return data.products
      .filter((p) => p.garmentTypeId === type.id)
      .map((product) => ({ product, from: false, tiers: [], drivers: [] }));
  }
  return data.products.flatMap((product) => {
    const matches = product.offerings.filter(
      (o) =>
        o.garmentTypeId === type.id &&
        o.service === sel.service &&
        (sel.view === "all" || o.tier === sel.tier),
    );
    if (matches.length === 0) return [];
    const prices = matches.map((o) => o.price);
    return [
      {
        product,
        price: Math.min(...prices),
        from: new Set(prices).size > 1,
        tiers: TIER_IDS.filter((t) => matches.some((o) => o.tier === t)),
        drivers: matches[0].drivers,
      },
    ];
  });
}

/**
 * How a tier card may present its rate. "From" is only claimed when a real,
 * orderable piece is offered at exactly that amount; otherwise the number is
 * labelled for what it is — the rate-card base rate.
 */
export function rateClaim(
  data: ExplorerData,
  type: GarmentType,
  service: ServiceMode,
  tier: TierId,
): { rate: number; label: "From" | "Base rate"; designs?: number } | undefined {
  const rate = type.rates[service][tier];
  if (rate == null) return undefined;
  const offers = data.products.flatMap((p) =>
    p.offerings.filter((o) => o.garmentTypeId === type.id && o.service === service && o.tier === tier),
  );
  return {
    rate,
    label: offers.some((o) => o.price === rate) ? "From" : "Base rate",
    designs: data.truncated ? undefined : offers.length,
  };
}
