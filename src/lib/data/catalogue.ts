import "server-only";

import { cache } from "react";
import {
  PAGE_SIZE,
  applyCatalogueQuery,
  computeFacets,
  compareFacets,
  isFiltered,
  pageCount,
  parseCatalogueQuery,
  searchTokens,
  usefulFacets,
  type CatalogueFacets,
  type CatalogueQuery,
  type FacetValue,
  type Listable,
  type RawParams,
  type SortKey,
} from "@/lib/catalogue/query";
import {
  COLLECTION_COLUMNS,
  FULL_LIST_COLUMNS,
  LEGACY_LIST_COLUMNS,
  LIST_COLUMNS,
  PRODUCT_COLUMNS,
  PRODUCT_COLUMNS_LEGACY,
  toCollection,
  toListItem,
  toProduct,
} from "@/lib/catalogue/rows";
import { TAG } from "@/lib/catalogue/cache-tags";
import { displayPrice } from "@/lib/data/catalogue-utils";
import { getRateCard } from "@/lib/data/pricing";
import {
  DataUnavailableError,
  createPublicReadClient,
  hasDatabase,
  isMissingColumn,
  isMissingFunction,
  isMissingTable,
  knownMissing,
  rememberMissing,
} from "@/lib/supabase/cached";
import { catalogueMediaUrl } from "@/lib/supabase/env";
import type { Collection, ProductListItem, ProductWithCollection } from "@/types/catalogue";

// Pure helpers live in catalogue-utils so client components can use them.
export {
  collectionHref,
  formatPrice,
  formatProductPrice,
  heroMedia,
  productHref,
} from "@/lib/data/catalogue-utils";

/*
 * Every public read of the catalogue. Each function asks the database for only
 * the rows and columns it needs, with a hard limit — nothing loads the whole
 * catalogue, so cost follows the page, not the number of pieces. (PostgREST
 * also silently cuts any response at 1,000 rows, so an unbounded read would be
 * wrong before it was slow.)
 *
 * Two layers of caching, doing different jobs:
 *   - React `cache()` shares one read between generateMetadata(), the page and
 *     its JSON-LD within a single render. It does not outlive the request.
 *   - Tagged fetches (lib/supabase/cached.ts) persist across requests until an
 *     admin save expires the tag. Free-form searches and filters skip this.
 *
 * Failures throw DataUnavailableError; "not found" is only ever a real answer.
 */

/** PostgREST's per-response row cap in Supabase projects. */
const MAX_ROWS = 1000;
const RELATED_LIMIT = 4;
/**
 * Past this row, find the page's ids first and then read their cards. Postgres
 * builds every skipped row's card (photo, collection) otherwise.
 */
const DEEP_OFFSET = 10 * PAGE_SIZE;
/** Pieces the pricing page compares; beyond this it says so and links to the collections. */
export const EXPLORER_LIMIT = 240;

/** Reads `columns`, or the older set on a database without the latest migration. */
async function withFallback<T extends { error: { code?: string } | null }>(
  run: (columns: string) => PromiseLike<T>,
  columns: string,
  older: string,
): Promise<T> {
  if (knownMissing(columns)) return run(older);
  const first = await run(columns);
  if (!isMissingColumn(first.error)) return first;
  rememberMissing(columns);
  return run(older);
}

// ---- Collections ------------------------------------------------------------

export const getCollections = cache(async (): Promise<Collection[]> => {
  if (!hasDatabase()) return [];
  const { data, error } = await createPublicReadClient([TAG.collections])
    .from("collections")
    .select(COLLECTION_COLUMNS)
    .order("sort_order")
    .order("name")
    .limit(200);
  if (error) throw new DataUnavailableError("Collections", error);
  return data.map(toCollection);
});

export async function getFeaturedCollections() {
  return (await getCollections()).filter((c) => c.featured);
}

export async function getCollectionBySlug(slug: string) {
  return (await getCollections()).find((c) => c.slug === slug);
}

// ---- Listings ---------------------------------------------------------------

export interface CatalogueListing {
  query: CatalogueQuery;
  /** Choices worth offering, for the whole collection. */
  facets: CatalogueFacets;
  items: ProductListItem[];
  /** Pieces matching the query, across all pages. */
  total: number;
  pages: number;
}

/**
 * Order columns per sort — each matches an index and ends in a unique column.
 * `nullsFirst` only where the index says so: spelling it out elsewhere stops
 * Postgres using the index.
 */
const ORDER: Record<SortKey, { column: string; ascending: boolean; nullsFirst?: boolean }[]> = {
  featured: [
    { column: "featured", ascending: false },
    { column: "sort_order", ascending: true },
    { column: "created_at", ascending: false },
    { column: "id", ascending: true },
  ],
  newest: [
    { column: "created_at", ascending: false },
    { column: "id", ascending: true },
  ],
  "price-asc": [
    { column: "list_price", ascending: true },
    { column: "id", ascending: true },
  ],
  "price-desc": [
    { column: "list_price", ascending: false, nullsFirst: false },
    { column: "id", ascending: true },
  ],
};

const listTags = (collectionId?: string) => [
  collectionId ? TAG.collectionProducts(collectionId) : TAG.products,
  TAG.collections,
];

const FACETS = "catalogue_facets";

/**
 * Filter choices, or null on a database without the catalogue-scale migration
 * (listings then use the bounded in-memory path).
 */
const loadFacets = cache(async (collectionId?: string): Promise<CatalogueFacets | null> => {
  if (knownMissing(FACETS)) return null;
  const { data, error } = await createPublicReadClient([...listTags(collectionId), TAG.pricing]).rpc(
    FACETS,
    collectionId ? { p_collection: collectionId } : {},
    { get: true },
  );
  if (isMissingFunction(error)) {
    rememberMissing(FACETS);
    return null;
  }
  if (error) throw new DataUnavailableError("Catalogue filters", error);
  const list = (v: FacetValue[]) => [...v].sort(compareFacets);
  return {
    fabric: list(data.fabric),
    colour: list(data.colour),
    size: list(data.size),
    min: data.min ?? undefined,
    max: data.max ?? undefined,
    total: data.total,
  };
});

/** Before the migration: the first 1,000 pieces, once, then filtered in memory. */
const loadLegacyPieces = cache(async (collectionId?: string) => {
  const run = (columns: string) => {
    let select = createPublicReadClient([...listTags(collectionId), TAG.pricing])
      .from("products")
      .select(columns)
      .eq("available", true);
    if (collectionId) select = select.eq("collection_id", collectionId);
    return select.order("sort_order").order("id").limit(MAX_ROWS);
  };
  const [{ data, error }, rateCard] = await Promise.all([
    withFallback(run, FULL_LIST_COLUMNS, LEGACY_LIST_COLUMNS),
    getRateCard(),
  ]);
  if (error) throw new DataUnavailableError("Pieces", error);
  if (data.length === MAX_ROWS) {
    console.warn("[catalogue] listing truncated at 1,000 — apply the catalogue-scale migration");
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase row
  return data.map((row: any): Listable & { item: ProductListItem } => {
    const item = toListItem(row, rateCard);
    return {
      item,
      id: row.id,
      name: row.name,
      description: row.description,
      collectionName: item.collection.name,
      fabrics: row.fabrics,
      colours: row.colours,
      sizes: row.sizes,
      listPrice: displayPrice(item),
      featured: row.featured,
      sortOrder: row.sort_order,
      createdAt: row.created_at,
    };
  });
});

const EMPTY_FACETS: CatalogueFacets = { fabric: [], colour: [], size: [], total: 0 };

/**
 * One page of published pieces — in a collection, or across the catalogue —
 * for untrusted URL parameters.
 */
export async function getListing({
  collectionId,
  params = {},
}: {
  collectionId?: string;
  params?: RawParams;
} = {}): Promise<CatalogueListing> {
  if (!hasDatabase()) {
    const query = parseCatalogueQuery(params, EMPTY_FACETS);
    return { query, facets: EMPTY_FACETS, items: [], total: 0, pages: 1 };
  }

  const facets = await loadFacets(collectionId);
  if (!facets) {
    const pieces = await loadLegacyPieces(collectionId);
    const offered = usefulFacets(computeFacets(pieces));
    const query = parseCatalogueQuery(params, offered);
    const matches = applyCatalogueQuery(pieces, query);
    const from = (query.page - 1) * PAGE_SIZE;
    return {
      query,
      facets: offered,
      items: matches.slice(from, from + PAGE_SIZE).map((m) => m.item),
      total: matches.length,
      pages: pageCount(matches.length),
    };
  }

  const offered = usefulFacets(facets);
  const query = parseCatalogueQuery(params, offered);
  const { items, total } = await queryPieces({ query, collectionId, knownTotal: facets.total });
  return { query, facets: offered, items, total, pages: pageCount(total) };
}

async function queryPieces({
  query,
  collectionId,
  knownTotal,
}: {
  query: CatalogueQuery;
  collectionId?: string;
  knownTotal: number;
}): Promise<{ items: ProductListItem[]; total: number }> {
  // Plain pages are few and shared by everyone, so they are cached, and their
  // total is already known. Filtered ones are counted and read live.
  const filtered = isFiltered(query);
  const from = (query.page - 1) * PAGE_SIZE;
  if (!filtered && from >= knownTotal) return { items: [], total: knownTotal };

  const tags = filtered ? undefined : listTags(collectionId);
  const deep = from >= DEEP_OFFSET;
  let select = createPublicReadClient(tags)
    .from("products")
    .select(deep ? "id" : LIST_COLUMNS, filtered ? { count: "exact" } : undefined)
    .eq("available", true);
  if (collectionId) select = select.eq("collection_id", collectionId);
  if (query.fabric) select = select.contains("fabrics", [query.fabric]);
  if (query.colour) select = select.contains("colours", [query.colour]);
  if (query.size) select = select.contains("sizes", [query.size]);
  if (query.min != null) select = select.gte("list_price", query.min);
  if (query.max != null) select = select.lte("list_price", query.max);
  const tokens = searchTokens(query.q);
  if (tokens.length > 0) {
    // Letters and digits only (searchTokens), each matched as a word prefix.
    select = select.textSearch("search_vector", tokens.map((t) => `${t}:*`).join(" & "), {
      config: "simple",
    });
  }
  for (const { column, ascending, nullsFirst } of ORDER[query.sort]) {
    select = select.order(column, { ascending, nullsFirst });
  }
  if (!deep) select = firstPhotoOnly(select);

  const [{ data, error, count, status }, rateCard] = await Promise.all([
    select.range(from, from + PAGE_SIZE - 1),
    getRateCard(),
  ]);
  // Past the last page: an empty answer, not a failure. By status, because some
  // PostgREST versions cut the error body short and its code is lost.
  if (status === 416) return { items: [], total: 0 };
  if (error) throw new DataUnavailableError("Pieces", error);
  const total = filtered ? (count ?? data.length) : knownTotal;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase rows
  let rows: any[] = data;
  if (deep && rows.length > 0) {
    const ids = rows.map((row) => row.id as string);
    const cards = await firstPhotoOnly(
      createPublicReadClient(tags).from("products").select(LIST_COLUMNS).in("id", ids),
    );
    if (cards.error) throw new DataUnavailableError("Pieces", cards.error);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase rows
    const byId = new Map((cards.data as any[]).map((row) => [row.id, row]));
    rows = ids.flatMap((id) => byId.get(id) ?? []);
  }
  return { items: rows.map((row) => toListItem(row, rateCard)), total };
}

/** Cards show one photo: the first. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the builder's row types are untyped here
function firstPhotoOnly<T extends { order: any; limit: any }>(select: T): T {
  return select
    .order("sort_order", { referencedTable: "product_media" })
    .limit(1, { referencedTable: "product_media" });
}

/** A short, fixed list of cards in the default order. Works with or without custom prices. */
async function listCards(
  tags: string[],
  limit: number,
  narrow: { collectionId?: string; featured?: boolean; ids?: string[] } = {},
): Promise<ProductListItem[]> {
  if (!hasDatabase()) return [];
  const run = (columns: string) => {
    let select = createPublicReadClient(tags).from("products").select(columns).eq("available", true);
    if (narrow.collectionId) select = select.eq("collection_id", narrow.collectionId);
    if (narrow.featured) select = select.eq("featured", true);
    if (narrow.ids) select = select.in("id", narrow.ids);
    for (const { column, ascending } of ORDER.featured) select = select.order(column, { ascending });
    return firstPhotoOnly(select).limit(limit);
  };
  const [{ data, error }, rateCard] = await Promise.all([
    withFallback(run, LIST_COLUMNS, LEGACY_LIST_COLUMNS),
    getRateCard(),
  ]);
  if (error) throw new DataUnavailableError("Pieces", error);
  return data.map((row) => toListItem(row, rateCard));
}

export function getFeaturedProducts(limit = 6) {
  return listCards([TAG.featured, TAG.collections], limit, { featured: true });
}

/** Other pieces from the same collection. */
export async function getRelatedProducts(product: { id: string; collectionId: string }) {
  const cards = await listCards(listTags(product.collectionId), RELATED_LIMIT + 1, {
    collectionId: product.collectionId,
  });
  return cards.filter((p) => p.id !== product.id).slice(0, RELATED_LIMIT);
}

/** The first piece's photo, for a collection with no cover of its own. */
export async function getCollectionLeadImage(collectionId: string) {
  const [lead] = await listCards(listTags(collectionId), 1, { collectionId });
  return lead?.media[0];
}

/** Current cards for specific pieces (hidden and deleted ones are simply absent). */
export async function getProductCardsByIds(ids: string[]) {
  const unique = [...new Set(ids)].slice(0, 60);
  if (unique.length === 0) return [];
  return listCards([...unique.map(TAG.product), TAG.collections], unique.length, { ids: unique });
}

/** Pieces for the pricing page, and whether there are more than it compares. */
export async function getExplorerProducts() {
  const cards = await listCards(
    [TAG.products, TAG.collections],
    EXPLORER_LIMIT + 1,
  );
  return { products: cards.slice(0, EXPLORER_LIMIT), truncated: cards.length > EXPLORER_LIMIT };
}

/** Names suggested in the testimonial form. */
export async function getPieceNames(limit = 200): Promise<string[]> {
  if (!hasDatabase()) return [];
  const { data, error } = await createPublicReadClient([TAG.pieceNames])
    .from("products")
    .select("name")
    .eq("available", true)
    .order("name")
    .order("id")
    .limit(limit);
  if (error) throw new DataUnavailableError("Piece names", error);
  return [...new Set(data.map((p) => p.name as string))];
}

// ---- One piece ----------------------------------------------------------------

const loadProduct = cache(async (column: "id" | "slug", value: string, tag: string) => {
  if (!hasDatabase()) return undefined;
  const run = (columns: string) =>
    createPublicReadClient([tag, TAG.collections])
      .from("products")
      .select(columns)
      .eq(column, value)
      .limit(1);
  const [{ data, error }, rateCard] = await Promise.all([
    withFallback(run, PRODUCT_COLUMNS, PRODUCT_COLUMNS_LEGACY),
    getRateCard(),
  ]);
  if (error) throw new DataUnavailableError("Piece", error);
  return data[0] ? toProduct(data[0], rateCard) : undefined;
});

/** Includes hidden pieces: the caller decides what "not available" means. */
export function getProductBySlug(slug: string): Promise<ProductWithCollection | undefined> {
  return isSlug(slug) ? loadProduct("slug", slug, TAG.productSlug(slug)) : Promise.resolve(undefined);
}

export function getProductById(id: string): Promise<ProductWithCollection | undefined> {
  return isUuid(id) ? loadProduct("id", id, TAG.product(id)) : Promise.resolve(undefined);
}

const isSlug = (v: string) => v.length <= 80 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v);
export const isUuid = (v: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/**
 * Pieces built ahead of time: the first in display order. The rest are built on
 * their first visit and then served static, so build time doesn't grow with
 * the catalogue.
 */
export async function getPrerenderedProductPaths(limit = 200) {
  if (!hasDatabase()) return [];
  let select = createPublicReadClient([TAG.products, TAG.collections])
    .from("products")
    .select("slug, collections!inner (slug)")
    .eq("available", true);
  for (const { column, ascending } of ORDER.featured) select = select.order(column, { ascending });
  const { data, error } = await select.limit(limit);
  if (error) throw new DataUnavailableError("Pieces", error);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase row
  return data.map((p: any) => ({ slug: p.collections.slug as string, product: p.slug as string }));
}

// ---- Renamed addresses ----------------------------------------------------------

/**
 * A renamed slug keeps working: admin saves record the old address in
 * `slug_redirects`, and the pages redirect (308) from it to the current one.
 * Undefined for slugs that never existed (those are genuine 404s).
 */
export async function findMovedProduct(oldSlug: string) {
  const id = await movedTargetId("product", oldSlug);
  return id ? getProductById(id) : undefined;
}

export async function findMovedCollection(oldSlug: string) {
  const id = await movedTargetId("collection", oldSlug);
  return id ? (await getCollections()).find((c) => c.id === id) : undefined;
}

const movedTargetId = cache(async (kind: "product" | "collection", oldSlug: string) => {
  if (!hasDatabase() || !isSlug(oldSlug)) return undefined;
  const { data, error } = await createPublicReadClient([TAG.redirects])
    .from("slug_redirects")
    .select("target_id")
    .eq("kind", kind)
    .eq("old_slug", oldSlug)
    .limit(1);
  // Table missing (migration not applied) just means "no history".
  if (isMissingTable(error)) return undefined;
  if (error) throw new DataUnavailableError("Address history", error);
  return data[0]?.target_id as string | undefined;
});

// ---- Sitemap --------------------------------------------------------------------

const SITEMAP_TAGS = [TAG.products, TAG.collections, TAG.pricing];

export interface SitemapProduct {
  path: string;
  updatedAt: string;
  images: string[];
}

export async function getPublishedProductCount(): Promise<number> {
  return (await getCollectionActivity()).reduce((n, c) => n + c.pieces, 0);
}

/** Each collection's published piece count and latest change, in one query. */
export const getCollectionActivity = cache(async () => {
  if (!hasDatabase()) return [];
  const { data, error } = await createPublicReadClient(SITEMAP_TAGS)
    .from("collections")
    .select("slug, updated_at, pieces:products (count), latest:products (updated_at)")
    .eq("pieces.available", true)
    .eq("latest.available", true)
    .order("updated_at", { referencedTable: "latest", ascending: false })
    .limit(1, { referencedTable: "latest" })
    .order("sort_order")
    .order("name")
    .limit(200);
  if (error) throw new DataUnavailableError("Sitemap collections", error);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase row
  return data.map((c: any) => ({
    slug: c.slug as string,
    updatedAt: c.updated_at as string,
    pieces: (c.pieces[0]?.count ?? 0) as number,
    latestPieceAt: c.latest[0]?.updated_at as string | undefined,
  }));
});

/**
 * Published pieces `from`..`from + size`, oldest first — so a new piece joins
 * the last batch and earlier batches keep their members. Read in blocks of
 * 1,000, PostgREST's response cap.
 */
export async function getSitemapBatch(from: number, size: number): Promise<SitemapProduct[]> {
  if (!hasDatabase()) return [];
  const out: SitemapProduct[] = [];
  for (let at = from; at < from + size; at += MAX_ROWS) {
    const want = Math.min(MAX_ROWS, from + size - at);
    const { data, error } = await createPublicReadClient(SITEMAP_TAGS)
      .from("products")
      .select("slug, updated_at, collections!inner (slug), product_media (path, sort_order)")
      .eq("available", true)
      .order("created_at")
      .order("id")
      .range(at, at + want - 1);
    if (error) throw new DataUnavailableError("Sitemap", error);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase row
    for (const row of data as any[]) {
      out.push({
        path: `/collections/${row.collections.slug}/${row.slug}`,
        updatedAt: row.updated_at,
        images: [...row.product_media]
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((m) => catalogueMediaUrl(m.path)),
      });
    }
    if (data.length < want) break;
  }
  return out;
}
