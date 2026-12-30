/*
 * The catalogue's URL state: what a listing can be asked for, how that is
 * read from (and written back to) the address bar, and which of those
 * addresses search engines may index. Pure — shared by the server pages, the
 * filter form and the tests.
 *
 * Every state has exactly ONE address: values are validated against the facets
 * the catalogue really has, defaults are dropped and the order is fixed. A page
 * reached through any other spelling redirects to that address (see
 * components/collection/catalogue-results.tsx), so parameters can't multiply
 * into an endless crawl space.
 */

export const PAGE_SIZE = 24;
/** Deepest numbered page served; beyond this a listing must be narrowed. */
export const MAX_PAGE = 2500;
export const MAX_QUERY_LENGTH = 60;
const MAX_TOKENS = 6;
const MAX_PRICE = 999_999_999;

export const SORT_LABELS = {
  featured: "Featured",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
} as const;

export type SortKey = keyof typeof SORT_LABELS;
export const DEFAULT_SORT: SortKey = "featured";

export const FACET_KEYS = ["fabric", "colour", "size"] as const;
export type FacetKey = (typeof FACET_KEYS)[number];

/** Every parameter a listing understands, in canonical order. */
export const PARAM_KEYS = ["q", ...FACET_KEYS, "min", "max", "sort", "page"] as const;

export interface CatalogueQuery {
  q?: string;
  fabric?: string;
  colour?: string;
  size?: string;
  /** Naira, inclusive. */
  min?: number;
  max?: number;
  sort: SortKey;
  page: number;
}

export interface FacetValue {
  value: string;
  count: number;
}

export interface CatalogueFacets {
  fabric: FacetValue[];
  colour: FacetValue[];
  size: FacetValue[];
  /** Lowest and highest published price; absent when nothing is priced. */
  min?: number;
  max?: number;
  /** Published pieces before any filter. */
  total: number;
}

export type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function price(v: string | undefined): number | undefined {
  const digits = (v ?? "").replace(/[₦,\s]/g, "");
  if (!/^\d{1,9}$/.test(digits)) return undefined;
  const n = Number(digits);
  return n > 0 && n <= MAX_PRICE ? n : undefined;
}

/** Words a search looks for: letters and digits only, so nothing reaches the database as syntax. */
export function searchTokens(q: string | undefined): string[] {
  return [...new Set((q ?? "").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])].slice(0, MAX_TOKENS);
}

/** Read untrusted parameters into a valid query; anything unknown is dropped. */
export function parseCatalogueQuery(
  raw: RawParams,
  facets: Pick<CatalogueFacets, FacetKey>,
): CatalogueQuery {
  const q = (first(raw.q) ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH).trim();
  const facet = (key: FacetKey) => {
    const want = (first(raw[key]) ?? "").trim().toLowerCase();
    return want ? facets[key].find((f) => f.value.toLowerCase() === want)?.value : undefined;
  };
  let min = price(first(raw.min));
  let max = price(first(raw.max));
  if (min != null && max != null && min > max) [min, max] = [max, min];
  const sort = first(raw.sort) ?? "";
  const page = first(raw.page) ?? "";

  return prune({
    q: searchTokens(q).length > 0 ? q : undefined,
    fabric: facet("fabric"),
    colour: facet("colour"),
    size: facet("size"),
    min,
    max,
    sort: Object.hasOwn(SORT_LABELS, sort) ? (sort as SortKey) : DEFAULT_SORT,
    page: /^[1-9]\d{0,4}$/.test(page) ? Number(page) : 1,
  });
}

function prune(query: CatalogueQuery): CatalogueQuery {
  return Object.fromEntries(
    Object.entries(query).filter(([, v]) => v !== undefined),
  ) as unknown as CatalogueQuery;
}

/** The query's one canonical query string, without the "?". Empty for the default listing. */
export function catalogueQueryString(query: CatalogueQuery): string {
  const out = new URLSearchParams();
  for (const key of PARAM_KEYS) {
    const value = query[key];
    if (value === undefined || value === "") continue;
    if (key === "sort" && value === DEFAULT_SORT) continue;
    if (key === "page" && value === 1) continue;
    out.set(key, String(value));
  }
  return out.toString();
}

/** The listing parameters exactly as requested, for comparing with the canonical string. */
export function requestedQueryString(raw: RawParams): string {
  const out = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    if (!(PARAM_KEYS as readonly string[]).includes(key)) continue;
    for (const v of Array.isArray(value) ? value : [value ?? ""]) out.append(key, v);
  }
  return out.toString();
}

export function catalogueUrl(path: string, query: CatalogueQuery): string {
  const qs = catalogueQueryString(query);
  return qs ? `${path}?${qs}` : path;
}

/** Whether the listing is narrowed or re-ordered (anything but its page number). */
export function isFiltered(query: CatalogueQuery): boolean {
  return activeFilterCount(query) > 0 || !!query.q || query.sort !== DEFAULT_SORT;
}

/** Facet and price filters in use — the number on the FILTER button. */
export function activeFilterCount(query: CatalogueQuery): number {
  return (
    FACET_KEYS.filter((k) => query[k]).length + (query.min != null || query.max != null ? 1 : 0)
  );
}

export function pageCount(total: number): number {
  return Math.min(MAX_PAGE, Math.max(1, Math.ceil(total / PAGE_SIZE)));
}

/** Numbered links to show: first, last, and the pages around the current one. `null` is a gap. */
export function pageWindow(page: number, pages: number): (number | null)[] {
  const keep = [1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages);
  const sorted = [...new Set(keep)].sort((a, b) => a - b);
  return sorted.flatMap((n, i) => {
    const gap = i > 0 ? n - sorted[i - 1] : 1;
    if (gap === 2) return [n - 1, n];
    return gap > 2 ? [null, n] : [n];
  });
}

// ---- Reference implementation ----------------------------------------------

/** What a listing filters and orders by, for one piece. */
export interface Listable {
  id: string;
  name: string;
  description: string;
  collectionName: string;
  fabrics: string[];
  colours: string[];
  sizes: string[];
  /** The price the piece's card shows; undefined for "price on request". */
  listPrice?: number;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
}

const newestFirst = (a: Listable, b: Listable) =>
  Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.createdAt.localeCompare(a.createdAt);
const byId = (a: Listable, b: Listable) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

const COMPARE: Record<SortKey, (a: Listable, b: Listable) => number> = {
  featured: (a, b) =>
    Number(b.featured) - Number(a.featured) ||
    a.sortOrder - b.sortOrder ||
    newestFirst(a, b) ||
    byId(a, b),
  newest: (a, b) => newestFirst(a, b) || byId(a, b),
  // "Price on request" goes last either way.
  "price-asc": (a, b) => (a.listPrice ?? Infinity) - (b.listPrice ?? Infinity) || byId(a, b),
  "price-desc": (a, b) => (b.listPrice ?? -1) - (a.listPrice ?? -1) || byId(a, b),
};

// Infinity - Infinity is NaN, which `||` already treats as "equal".

/**
 * The listing rules in plain TypeScript. The database does this work once the
 * catalogue-scale migration is applied; this version serves a database without
 * it (bounded), and is what the integration tests hold the SQL to.
 */
export function applyCatalogueQuery<T extends Listable>(items: T[], query: CatalogueQuery): T[] {
  const tokens = searchTokens(query.q);
  return items
    .filter((p) => {
      if (query.fabric && !p.fabrics.includes(query.fabric)) return false;
      if (query.colour && !p.colours.includes(query.colour)) return false;
      if (query.size && !p.sizes.includes(query.size)) return false;
      if (query.min != null && !(p.listPrice != null && p.listPrice >= query.min)) return false;
      if (query.max != null && !(p.listPrice != null && p.listPrice <= query.max)) return false;
      if (tokens.length === 0) return true;
      const words =
        [p.name, p.description, p.collectionName, ...p.fabrics, ...p.colours]
          .join(" ")
          .toLowerCase()
          .match(/[\p{L}\p{N}]+/gu) ?? [];
      return tokens.every((t) => words.some((w) => w.startsWith(t)));
    })
    .sort(COMPARE[query.sort]);
}

export function computeFacets(items: Listable[]): CatalogueFacets {
  const tally = (pick: (p: Listable) => string[]) => {
    const counts = new Map<string, number>();
    for (const item of items) {
      for (const v of new Set(pick(item))) counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    return [...counts].map(([value, count]) => ({ value, count })).sort(compareFacets);
  };
  const prices = items.flatMap((p) => (p.listPrice != null ? [p.listPrice] : []));
  return {
    fabric: tally((p) => p.fabrics),
    colour: tally((p) => p.colours),
    size: tally((p) => p.sizes),
    min: prices.length > 0 ? prices.reduce((a, b) => Math.min(a, b)) : undefined,
    max: prices.length > 0 ? prices.reduce((a, b) => Math.max(a, b)) : undefined,
    total: items.length,
  };
}

/** Most common first, then alphabetical. */
export const compareFacets = (a: FacetValue, b: FacetValue) =>
  b.count - a.count || (a.value < b.value ? -1 : 1);

/**
 * The choices worth offering. Prompts ("Help me choose") aren't attributes, and
 * a value every piece has can't narrow anything, so neither is shown.
 */
export function usefulFacets(facets: CatalogueFacets): CatalogueFacets {
  const NOT_AN_ATTRIBUTE = /help me|something else|^other$/i;
  const keep = (list: FacetValue[]) =>
    list.filter((f) => f.count < facets.total && !NOT_AN_ATTRIBUTE.test(f.value));
  return {
    ...facets,
    fabric: keep(facets.fabric),
    colour: keep(facets.colour),
    size: keep(facets.size),
  };
}
