import "server-only";

import { cache } from "react";
import { createServiceClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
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

function missingTable(error: { code?: string }) {
  return error.code === "42P01" || error.code === "PGRST205";
}

export const getRateCard = cache(async (): Promise<RateCard> => {
  if (!isSupabaseConfigured || !process.env.SUPABASE_SECRET_KEY) return EMPTY;
  const supabase = createServiceClient();
  const [tiers, items] = await Promise.all([
    supabase.from("price_tiers").select("*").order("sort_order"),
    supabase.from("rate_card").select("*").order("sort_order").order("name"),
  ]);
  const error = tiers.error ?? items.error;
  if (error) {
    if (missingTable(error)) {
      console.warn("[pricing] rate card unavailable — apply the pricing migration");
    } else {
      console.error("[pricing] failed to load the rate card", error);
    }
    return EMPTY;
  }
  return {
    tiers: (tiers.data ?? []).map(toPriceTier).filter((t) => isTierId(t.id)),
    items: (items.data ?? []).map(toRateCardItem),
  };
});

/** Each product's rate-card links, by product id. Empty when the migration is missing. */
export const getProductPriceLinks = cache(async () => {
  const links = new Map<
    string,
    { garments: string[]; tiers: string[]; addOns: string[]; customPrice: number | null }
  >();
  if (!isSupabaseConfigured || !process.env.SUPABASE_SECRET_KEY) return links;
  const { data, error } = await selectPriceLinks();
  if (error) {
    if (error.code !== "42703") console.error("[pricing] failed to load product links", error);
    return links;
  }
  for (const row of data) {
    links.set(row.id, {
      garments: row.garments ?? [],
      tiers: row.tiers ?? [],
      addOns: row.add_ons ?? [],
      customPrice: row.custom_price ?? null,
    });
  }
  return links;
});

/**
 * Every product's rate-card links. Falls back to the columns without
 * `custom_price` until its migration is applied, so rate-card prices keep working.
 */
export async function selectPriceLinks(ids?: string[]) {
  const run = (columns: string) => {
    const q = createServiceClient().from("products").select(columns);
    return ids ? q.in("id", ids) : q;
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
