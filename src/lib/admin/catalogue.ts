import "server-only";

import { createServiceClient } from "@/lib/supabase/admin";
import { catalogueMediaUrl } from "@/lib/supabase/env";
import { selectPriceLinks } from "@/lib/data/pricing";

/*
 * Admin reads for the catalogue — includes hidden pieces and every photo.
 * Callers must have passed `requireAdmin()` first.
 */

export interface AdminProductMedia {
  id: string;
  path: string;
  url: string;
  alt: string;
  type: string;
  cutout: boolean;
  position: string | null;
  sortOrder: number;
}

export interface AdminProduct {
  id: string;
  collectionId: string;
  collectionName: string;
  slug: string;
  name: string;
  description: string;
  price: number | null;
  featured: boolean;
  available: boolean;
  whatsappEnabled: boolean;
  sortOrder: number;
  fabrics: string[];
  colours: string[];
  sizes: string[];
  seoTitle: string;
  seoDescription: string;
  media: AdminProductMedia[];
  /** Rate-card links — empty when the piece has its own fixed price. */
  garments: string[];
  tiers: string[];
  addOns: string[];
  /** Own complete-outfit price within the tier's range; null = the rate card's. */
  customPrice: number | null;
}

export interface AdminCollection {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  headline: string | null;
  singular: string | null;
  description: string;
  heroImagePath: string | null;
  heroImageUrl: string | null;
  heroImageAlt: string;
  heroImageCutout: boolean;
  heroImagePosition: string | null;
  backdropPath: string | null;
  backdropUrl: string | null;
  featured: boolean;
  sortOrder: number;
  productCount: number;
  seoTitle: string;
  seoDescription: string;
}

const PRODUCT_COLUMNS =
  "id, collection_id, slug, name, description, price, featured, available, whatsapp_enabled, sort_order, fabrics, colours, sizes, seo_title, seo_description, collections (name), product_media (id, path, alt, type, cutout, position, sort_order)";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase row
function toAdminProduct(row: any): AdminProduct {
  return {
    id: row.id,
    collectionId: row.collection_id,
    collectionName: row.collections?.name ?? "",
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: row.price,
    featured: row.featured,
    available: row.available,
    whatsappEnabled: row.whatsapp_enabled,
    sortOrder: row.sort_order,
    fabrics: row.fabrics ?? [],
    colours: row.colours ?? [],
    sizes: row.sizes ?? [],
    seoTitle: row.seo_title ?? "",
    seoDescription: row.seo_description ?? "",
    media: [...(row.product_media ?? [])]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((m) => ({
        id: m.id,
        path: m.path,
        url: catalogueMediaUrl(m.path),
        alt: m.alt,
        type: m.type,
        cutout: m.cutout,
        position: m.position,
        sortOrder: m.sort_order,
      })),
    garments: [],
    tiers: ["bronze", "silver", "gold"],
    addOns: [],
    customPrice: null,
  };
}

/** Rate-card links live in their own query so admin works before the pricing migration. */
async function withPriceLinks(products: AdminProduct[]) {
  if (products.length === 0) return products;
  const { data, error } = await selectPriceLinks(products.map((p) => p.id));
  if (error) return products;
  const byId = new Map(data.map((r) => [r.id, r]));
  return products.map((p) => {
    const r = byId.get(p.id);
    return r
      ? {
          ...p,
          garments: r.garments ?? [],
          tiers: r.tiers ?? [],
          addOns: r.add_ons ?? [],
          customPrice: r.custom_price ?? null,
        }
      : p;
  });
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
  const { data, error } = await createServiceClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return withPriceLinks(data.map(toAdminProduct));
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  const { data } = await createServiceClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  return data ? (await withPriceLinks([toAdminProduct(data)]))[0] : null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase row
function toAdminCollection(row: any): AdminCollection {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    headline: row.headline,
    singular: row.singular,
    description: row.description,
    heroImagePath: row.hero_image_path,
    heroImageUrl: row.hero_image_path ? catalogueMediaUrl(row.hero_image_path) : null,
    heroImageAlt: row.hero_image_alt,
    heroImageCutout: row.hero_image_cutout,
    heroImagePosition: row.hero_image_position,
    backdropPath: row.backdrop_path,
    backdropUrl: row.backdrop_path ? catalogueMediaUrl(row.backdrop_path) : null,
    featured: row.featured,
    sortOrder: row.sort_order,
    productCount: row.products?.[0]?.count ?? 0,
    seoTitle: row.seo_title ?? "",
    seoDescription: row.seo_description ?? "",
  };
}

export async function listAdminCollections(): Promise<AdminCollection[]> {
  const { data, error } = await createServiceClient()
    .from("collections")
    .select("*, products (count)")
    .order("sort_order")
    .order("name");
  if (error) throw error;
  return data.map(toAdminCollection);
}

export async function getAdminCollection(id: string): Promise<AdminCollection | null> {
  const { data } = await createServiceClient()
    .from("collections")
    .select("*, products (count)")
    .eq("id", id)
    .maybeSingle();
  return data ? toAdminCollection(data) : null;
}
