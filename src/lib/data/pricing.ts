import "server-only";

import { cache } from "react";
import { createServiceClient } from "@/lib/supabase/admin";
import { TAG } from "@/lib/catalogue/cache-tags";
import {
  DataUnavailableError,
  createPublicReadClient,
  hasDatabase,
  isMissingTable,
} from "@/lib/supabase/cached";
import {
  TIER_IDS,
  isTierId,
  type PriceTier,
  type RateCard,
  type RateCardItem,
  type TierId,
} from "@/lib/pricing";

/*
 * The rate card and its tiers (`rate_card`, `price_tiers`), edited in
 * /admin/pricing. Loaded in their own queries so the rest of the site keeps
 * working on a database that hasn't had the pricing migration applied —
 * pieces then fall back to their own price.
 */

export type { RateCard };

const EMPTY: RateCard = { tiers: [], items: [] };

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase row
export function toRateCardItem(row: any): RateCardItem {
  const prices = (mode: "full" | "sewing") =>
    Object.fromEntries(
      TIER_IDS.flatMap((t) => (row[`${mode}_${t}`] == null ? [] : [[t, row[`${mode}_${t}`]]])),
    ) as Partial<Record<TierId, number>>;
  return {
    slug: row.slug,
    name: row.name,
    section: row.section ?? "",
    description: row.description ?? "",
    prices: { full: prices("full"), sewing: prices("sewing") },
    labels: Object.fromEntries(
      TIER_IDS.flatMap((t) => (row[`${t}_label`] ? [[t, row[`${t}_label`]]] : [])),
    ),
    sortOrder: row.sort_order ?? 0,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase row
export function toPriceTier(row: any): PriceTier {
  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline ?? "",
    description: row.description ?? "",
    inclusions: (row.inclusions ?? []).filter((s: string) => s.trim()),
    // Absent until the pricing-explorer migration is applied.
    sewingDescription: row.sewing_description ?? "",
    sewingInclusions: (row.sewing_inclusions ?? []).filter((s: string) => s.trim()),
    featured: row.featured,
    sortOrder: row.sort_order ?? 0,
  };
}

async function loadRateCard(supabase: ReturnType<typeof createServiceClient>): Promise<RateCard> {
  const [tiers, items] = await Promise.all([
    supabase.from("price_tiers").select("*").order("sort_order"),
    supabase.from("rate_card").select("*").order("sort_order").order("name"),
  ]);
  const error = tiers.error ?? items.error;
  if (isMissingTable(error)) {
    console.warn("[pricing] rate card unavailable — apply the pricing migration");
    return EMPTY;
  }
  // Never fall back to "no prices" on an outage: every piece would read
  // "Price on request" until the next refresh.
  if (error) throw new DataUnavailableError("Rate card", error);
  return {
    tiers: (tiers.data ?? []).map(toPriceTier).filter((t) => isTierId(t.id)),
    items: (items.data ?? []).map(toRateCardItem),
  };
}

/** For public pages: cached until an admin saves pricing. */
export const getRateCard = cache(async (): Promise<RateCard> =>
  hasDatabase() ? loadRateCard(createPublicReadClient([TAG.pricing])) : EMPTY,
);

/** For the admin: always the current rows, so edits and checks never use a stale rate. */
export const getCurrentRateCard = cache(async (): Promise<RateCard> =>
  hasDatabase() ? loadRateCard(createServiceClient()) : EMPTY,
);

/**
 * Rate-card links for the given products (admin). Falls back to the columns without
 * `custom_price` until its migration is applied, so rate-card prices keep working.
 */
export async function selectPriceLinks(ids: string[]) {
  const run = (columns: string) => {
    return createServiceClient().from("products").select(columns).in("id", ids);
  };
  const first = await run("id, garments, tiers, add_ons, custom_price");
  if (first.error?.code !== "42703") return first as PriceLinkResult;
  return (await run("id, garments, tiers, add_ons")) as PriceLinkResult;
}

type PriceLinkResult = {
  data: {
    id: string;
    garments: string[] | null;
    tiers: string[] | null;
    add_ons: string[] | null;
    custom_price?: number | null;
  }[];
  error: null;
} | { data: null; error: { code: string } };
