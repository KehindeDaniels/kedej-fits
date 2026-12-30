import "server-only";

import { createServiceClient } from "@/lib/supabase/admin";
import { catalogueMediaUrl } from "@/lib/supabase/env";
import { isUuid } from "@/lib/data/catalogue";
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

export const ADMIN_PAGE_SIZE = 60;

/** One page of pieces, hidden ones included, optionally within a collection or by name. */
export async function listAdminProducts({
  collectionId,
  name,
  page = 1,
}: { collectionId?: string; name?: string; page?: number } = {}): Promise<{
  products: AdminProduct[];
  total: number;
}> {
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  let select = createServiceClient().from("products").select(PRODUCT_COLUMNS, { count: "exact" });
  if (collectionId) select = select.eq("collection_id", collectionId);
  // % _ and \ are wildcards in a LIKE pattern; match them literally.
  if (name) select = select.ilike("name", `%${name.replace(/[\\%_]/g, "\\$&")}%`);
  const { data, error, count } = await select
    .order("sort_order")
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  if (error?.code === "PGRST103") return { products: [], total: 0 };
  if (error) throw error;
  return { products: await withPriceLinks(data.map(toAdminProduct)), total: count ?? data.length };
}

const CHOICE_LIMIT = 500;

/**
 * Pieces a testimonial can be linked to: the first 500 by name, always
 * including the one already linked and the one the client says they wore.
 */
export async function listPieceChoices(story: {
  productId: string | null;
  submittedPiece: string | null;
}): Promise<{ id: string; label: string; name: string }[]> {
  const base = () =>
    createServiceClient().from("products").select("id, name, collections!inner (name)");
  const [list, linked, worn] = await Promise.all([
    base().eq("available", true).order("name").order("id").limit(CHOICE_LIMIT),
    story.productId && isUuid(story.productId) ? base().eq("id", story.productId).limit(1) : null,
    story.submittedPiece
      ? base().eq("available", true).eq("name", story.submittedPiece).limit(5)
      : null,
  ]);
  if (list.error) throw list.error;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase rows
  const rows: any[] = [...(linked?.data ?? []), ...(worn?.data ?? []), ...list.data];
  return [...new Map(rows.map((p) => [p.id, p])).values()].map((p) => ({
    id: p.id,
    name: p.name,
    label: `${p.name} — ${p.collections.name}`,
  }));
}

export async function pieceExists(id: string) {
  if (!isUuid(id)) return false;
  const { data } = await createServiceClient().from("products").select("id").eq("id", id).limit(1);
  return Boolean(data?.length);
}

/** How many pieces (hidden ones included) are priced with each garment. Counted by the database. */
export async function getGarmentUsage(slugs: string[]): Promise<Record<string, number>> {
  const counts = await Promise.all(
    slugs.map(async (slug) => {
      const { count } = await createServiceClient()
        .from("products")
        .select("id", { count: "exact", head: true })
        .or(`garments.cs.{${slug}},add_ons.cs.{${slug}}`);
      return [slug, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(counts);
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
