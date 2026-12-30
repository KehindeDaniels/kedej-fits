/*
 * What each cached read depends on, and what each admin save makes stale.
 *
 * Reads are tagged in lib/data/*; a static page inherits the tags of every read
 * it made, so expiring a tag refreshes exactly the pages, share images and
 * sitemap that showed the data — nothing else. Pure, so the mapping is tested.
 */

export const TAG = {
  /** Site settings: on every page (footer, WhatsApp number). */
  settings: "settings",
  /** Rate card and tiers: every page that shows a price. */
  pricing: "pricing",
  /** Collection names, copy, covers and order (the menu, breadcrumbs, cards). */
  collections: "collections",
  /** Any published piece changed: sitemap, search, the pricing page. */
  products: "products",
  /** The homepage's handpicked pieces. */
  featured: "featured",
  /** Names offered in the "which piece are you wearing?" list. */
  pieceNames: "piece-names",
  /** Old addresses. */
  redirects: "redirects",
  stories: "stories",
  /** The pieces listed in one collection. */
  collectionProducts: (collectionId: string) => `collection-products:${collectionId}`,
  product: (id: string) => `product:${id}`,
  /** By address, so a page cached as "not found" refreshes once the address exists. */
  productSlug: (slug: string) => `product-slug:${slug}`,
} as const;

/** The columns whose change decides what else must refresh. */
export interface ProductState {
  id: string;
  slug: string;
  name: string;
  collectionId: string;
  available: boolean;
  featured: boolean;
}

/** Tags to expire after a piece is created (`before` null), saved, or deleted (`after` null). */
export function productChangeTags(before: ProductState | null, after: ProductState | null): string[] {
  const tags = new Set<string>([TAG.products]);
  for (const state of [before, after]) {
    if (!state) continue;
    tags.add(TAG.product(state.id));
    tags.add(TAG.productSlug(state.slug));
    tags.add(TAG.collectionProducts(state.collectionId));
    if (state.featured) tags.add(TAG.featured);
  }
  if (before?.slug !== after?.slug) tags.add(TAG.redirects);
  if (before?.name !== after?.name || before?.available !== after?.available) {
    tags.add(TAG.pieceNames);
  }
  return [...tags];
}

/**
 * A collection's name, address and cover appear in the menu, breadcrumbs and
 * on every one of its pieces, so all collection-dependent pages refresh.
 */
export function collectionChangeTags(slugChanged: boolean): string[] {
  return slugChanged
    ? [TAG.collections, TAG.products, TAG.redirects]
    : [TAG.collections, TAG.products];
}
