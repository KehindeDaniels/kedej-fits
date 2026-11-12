import "server-only";

import { cache } from "react";
import { createServiceClient } from "@/lib/supabase/admin";
import { collectionImageAlt, productImageAlt } from "@/lib/seo/image-alt";
import { catalogueMediaUrl, isSupabaseConfigured } from "@/lib/supabase/env";
import { getProductPriceLinks, getRateCard } from "@/lib/data/pricing";
import { resolveProductPricing, startingPrice } from "@/lib/pricing";
import type {
  Collection,
  Product,
  ProductMedia,
  ProductMediaType,
  ProductWithCollection,
  SeoOverrides,
} from "@/types/catalogue";

// Pure helpers live in catalogue-utils so client components can use them.
export {
  collectionHref,
  formatPrice,
  formatProductPrice,
  heroMedia,
  productHref,
} from "@/lib/data/catalogue-utils";

/*
 * The catalogue lives in Supabase (`collections`, `products`,
 * `product_media`) and is managed in /admin. The whole catalogue is small, so
 * it is loaded in one go per request and filtered in memory; pages are
 * re-rendered whenever an admin saves a change.
 */

interface Catalogue {
  collections: Collection[];
  products: ProductWithCollection[];
}

/**
 * Editorial SEO fields live in their own query so the catalogue keeps loading
 * even on a database that hasn't had the SEO migration applied yet.
 */
type SeoRow = { id: string; seo_title: string | null; seo_description: string | null };

async function loadSeoOverrides(supabase: ReturnType<typeof createServiceClient>) {
  const [collections, products] = await Promise.all([
    supabase.from("collections").select("id, seo_title, seo_description"),
    supabase.from("products").select("id, seo_title, seo_description"),
  ]);
  if (collections.error || products.error) {
    console.warn(
      "[catalogue] SEO fields unavailable — apply the SEO migration",
      (collections.error ?? products.error)?.message,
    );
    return new Map<string, SeoOverrides>();
  }
  const rows = [...collections.data, ...products.data] as SeoRow[];
  return new Map(
    rows.map((r) => [
      r.id,
      { title: r.seo_title?.trim() || undefined, description: r.seo_description?.trim() || undefined },
    ]),
  );
}

const loadCatalogue = cache(async (): Promise<Catalogue> => {
  if (!isSupabaseConfigured || !process.env.SUPABASE_SECRET_KEY) {
    return { collections: [], products: [] };
  }
  const supabase = createServiceClient();

  const [collectionsResult, productsResult, seo, rateCard, priceLinks] = await Promise.all([
    supabase
      .from("collections")
      .select(
        "id, slug, name, tagline, headline, singular, description, hero_image_path, hero_image_alt, hero_image_cutout, hero_image_position, backdrop_path, featured, sort_order, updated_at",
      )
      .order("sort_order")
      .order("name"),
    supabase
      .from("products")
      .select(
        "id, collection_id, slug, name, description, price, currency, featured, available, whatsapp_enabled, sort_order, created_at, updated_at, fabrics, colours, sizes, product_media (path, alt, type, cutout, position, width, height, sort_order)",
      )
      .order("sort_order")
      .order("created_at", { ascending: false }),
    loadSeoOverrides(supabase),
    getRateCard(),
    getProductPriceLinks(),
  ]);

  if (collectionsResult.error || productsResult.error) {
    console.error(
      "[catalogue] failed to load",
      collectionsResult.error ?? productsResult.error,
    );
    return { collections: [], products: [] };
  }

  const collections: Collection[] = collectionsResult.data.map((row, i) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    headline: row.headline ?? undefined,
    singular: row.singular ?? undefined,
    description: row.description,
    heroImage: row.hero_image_path
      ? {
          url: catalogueMediaUrl(row.hero_image_path),
          alt: collectionImageAlt({ name: row.name, heroImage: { alt: row.hero_image_alt } }),
          cutout: row.hero_image_cutout,
          position: row.hero_image_position ?? undefined,
        }
      : undefined,
    backdrop: row.backdrop_path ? catalogueMediaUrl(row.backdrop_path) : undefined,
    featured: row.featured,
    sortOrder: row.sort_order ?? i,
    updatedAt: row.updated_at,
    seo: seo.get(row.id) ?? {},
  }));

  const byId = new Map(collections.map((c) => [c.id, c]));

  const products: ProductWithCollection[] = productsResult.data.flatMap((row) => {
    const collection = byId.get(row.collection_id);
    if (!collection) return [];
    // Alt text is written by the admin when they bother to; otherwise it is
    // described from the piece (see lib/seo/image-alt.ts) — never "image1".
    const media: ProductMedia[] = [...row.product_media]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((m, i) => {
        const type = m.type as ProductMediaType;
        return {
          url: catalogueMediaUrl(m.path),
          alt: productImageAlt({ alt: m.alt, type, cutout: m.cutout }, { name: row.name, collection }, i),
          type,
          cutout: m.cutout,
          position: m.position ?? undefined,
          sortOrder: m.sort_order,
        };
      });
    // Rate-card pieces are priced by the rate card; their own price column
    // only applies to one-off pieces that aren't linked to it.
    const links = priceLinks.get(row.id);
    const pricing = links
      ? resolveProductPricing(links, rateCard.items, rateCard.tiers)
      : undefined;
    const product: Product = {
      id: row.id,
      collectionId: row.collection_id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      price: (pricing ? startingPrice(pricing) : row.price) ?? undefined,
      pricing,
      currency: "NGN",
      featured: row.featured,
      available: row.available,
      whatsappEnabled: row.whatsapp_enabled,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      seo: seo.get(row.id) ?? {},
      options: { fabrics: row.fabrics, colours: row.colours, sizes: row.sizes },
      media,
    };
    return [{ ...product, collection }];
  });

  return { collections, products };
});

export async function getCollections() {
  return (await loadCatalogue()).collections;
}

export async function getFeaturedCollections() {
  return (await getCollections()).filter((c) => c.featured);
}

export async function getCollectionBySlug(slug: string) {
  return (await getCollections()).find((c) => c.slug === slug);
}

/** Every piece on sale (available), across collections. */
export async function getProducts() {
  return (await loadCatalogue()).products.filter((p) => p.available);
}

export async function getProductById(id: string) {
  return (await loadCatalogue()).products.find((p) => p.id === id);
}

export async function getProductBySlug(slug: string) {
  return (await loadCatalogue()).products.find((p) => p.slug === slug);
}

export async function getFeaturedProducts(limit = 6): Promise<ProductWithCollection[]> {
  return (await getProducts()).filter((p) => p.featured).slice(0, limit);
}

export async function getProductsByCollection(
  collection: Collection,
): Promise<ProductWithCollection[]> {
  return (await getProducts()).filter((p) => p.collectionId === collection.id);
}

/**
 * A renamed slug keeps working: admin saves record the old address in
 * `slug_redirects`, and the pages 301 from it to the current one. Returns
 * undefined for slugs that never existed (those are genuine 404s).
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
  if (!isSupabaseConfigured || !process.env.SUPABASE_SECRET_KEY) return undefined;
  const { data, error } = await createServiceClient()
    .from("slug_redirects")
    .select("target_id")
    .eq("kind", kind)
    .eq("old_slug", oldSlug)
    .maybeSingle();
  if (error) {
    // Table missing (migration not applied) just means "no history".
    if (error.code !== "42P01" && error.code !== "PGRST205") {
      console.error("[catalogue] slug history lookup failed", error);
    }
    return undefined;
  }
  return data?.target_id ?? undefined;
});
