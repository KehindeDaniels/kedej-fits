import type { Collection, Product, ProductMedia, ProductWithCollection } from "@/types/catalogue";

/* Pure catalogue helpers, safe for client components. */

export function productHref(product: Pick<ProductWithCollection, "slug" | "collection">) {
  return `/collections/${product.collection.slug}/${product.slug}`;
}

export function collectionHref(collection: Pick<Collection, "slug">) {
  return `/collections/${collection.slug}`;
}

export function formatPrice(price?: number) {
  return price ? `₦${price.toLocaleString("en-NG")}` : "Price on request";
}

export function heroMedia(product: Pick<Product, "media">): ProductMedia | undefined {
  return [...product.media].sort((a, b) => a.sortOrder - b.sortOrder)[0];
}

/** "Midnight Two-Piece" → "midnight-two-piece" — the piece's web address. */
export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
