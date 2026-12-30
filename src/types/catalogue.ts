/*
 * Catalogue model, shaped after the brief's generic schema (§7): one
 * `collections` table, one `products` table, one `product_media` table.
 * Adding a collection is a data change, never a new frontend.
 */

import type { ProductPricing } from "@/lib/pricing";

export interface CatalogueImage {
  url: string;
  alt: string;
  /** Transparent cutout — composed over a backdrop and contained, not cropped to fill. */
  cutout?: boolean;
  /** CSS object-position for the crop. */
  position?: string;
}

/** Optional editorial overrides; empty fields fall back to generated copy. */
export interface SeoOverrides {
  title?: string;
  description?: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  /** Short line under the name on cards. */
  tagline: string;
  /** Collection-page hero line; falls back to the name. */
  headline?: string;
  /** One garment from this collection, for copy like "Your Perfect Suit". */
  singular?: string;
  description: string;
  heroImage?: CatalogueImage;
  /** Opaque scene the hero image sits on. */
  backdrop?: string;
  featured: boolean;
  sortOrder: number;
  /** When the collection row last changed — drives the sitemap's lastModified. */
  updatedAt: string;
  seo: SeoOverrides;
}

export type ProductMediaType = "hero" | "gallery" | "detail" | "fabric" | "model";

export interface ProductMedia extends CatalogueImage {
  type: ProductMediaType;
  sortOrder: number;
}

export interface Product {
  id: string;
  collectionId: string;
  name: string;
  slug: string;
  description: string;
  /**
   * The price to quote in one number. For rate-card pieces this is the
   * starting ("From") price; omitted when the price is only given on enquiry.
   */
  price?: number;
  /** Set when the piece is priced from the rate card (tiers × service × add-ons). */
  pricing?: ProductPricing;
  currency: "NGN";
  featured: boolean;
  available: boolean;
  whatsappEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  seo: SeoOverrides;
  /** Choices offered on the product page; an empty list hides that choice. */
  options: ProductOptions;
  media: ProductMedia[];
}

export interface ProductOptions {
  fabrics: string[];
  colours: string[];
  sizes: string[];
}

export interface ProductWithCollection extends Product {
  collection: Collection;
}

/** What a catalogue card needs — listings never carry descriptions, options or every photo. */
export interface ProductListItem
  extends Pick<Product, "id" | "slug" | "name" | "price" | "pricing" | "whatsappEnabled" | "media"> {
  collection: Pick<Collection, "name" | "slug">;
}
