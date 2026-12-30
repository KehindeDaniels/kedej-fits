import { piecePrice, type ServiceMode } from "@/lib/pricing";
import type { Collection, Product, ProductListItem, ProductMedia } from "@/types/catalogue";

/* Pure catalogue helpers, safe for client components. */

export function productHref(product: Pick<ProductListItem, "slug" | "collection">) {
  return `/collections/${product.collection.slug}/${product.slug}`;
}

export function collectionHref(collection: Pick<Collection, "slug">) {
  return `/collections/${collection.slug}`;
}

export function formatPrice(price?: number) {
  return price ? `₦${price.toLocaleString("en-NG")}` : "Price on request";
}

/**
 * Every design is made in one tier at one fixed price (see
 * resolveProductPricing), so a piece's price never reads "From". Kept for
 * callers that ask.
 */
export function hasPriceChoice(product: Pick<Product, "pricing">) {
  return (product.pricing?.tiers.length ?? 0) > 1;
}

/** The piece's fixed price with our fabric (`full`) and sewing only (`sewing`). */
export function servicePrices(product: Pick<Product, "pricing">) {
  const out: Partial<Record<ServiceMode, number>> = {};
  const p = product.pricing;
  const tier = p?.tiers[0]?.id;
  if (!p || !tier) return out;
  for (const mode of ["full", "sewing"] as const) {
    const price = piecePrice(p, tier, mode);
    if (price != null) out[mode] = price;
  }
  return out;
}

/**
 * The one price a piece is listed at: with our fabric, or sewing only when that
 * is all that's offered. Undefined for "price on request". The database keeps
 * the same number in `products.list_price` for sorting and filtering.
 */
export function displayPrice(product: Pick<Product, "price" | "pricing">): number | undefined {
  const sp = servicePrices(product);
  return (sp.full ?? sp.sewing ?? product.price) || undefined;
}

export function formatProductPrice(product: Pick<Product, "price" | "pricing">) {
  return formatPrice(displayPrice(product));
}

/** "Sewing only · ₦175,000" — when the piece can also be sewn from the customer's cloth. */
export function sewingOnlyLine(product: Pick<Product, "pricing">) {
  const sp = servicePrices(product);
  if (sp.full == null || sp.sewing == null) return undefined;
  return `Sewing only · ${formatPrice(sp.sewing)}`;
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
