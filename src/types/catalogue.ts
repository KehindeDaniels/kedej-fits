/*
 * Catalogue model, shaped after the brief's generic schema (§7): one
 * `collections` table, one `products` table, one `product_media` table.
 * Adding a collection is a data change, never a new frontend.
 */

export interface CatalogueImage {
  url: string;
  alt: string;
  /** Transparent cutout — composed over a backdrop and contained, not cropped to fill. */
  cutout?: boolean;
  /** CSS object-position for the crop. */
  position?: string;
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
  /** Omitted when the price is only given on enquiry. */
  price?: number;
  currency: "NGN";
  featured: boolean;
  available: boolean;
  whatsappEnabled: boolean;
  createdAt: string;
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
