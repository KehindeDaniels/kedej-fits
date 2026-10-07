import "server-only";

import { cache } from "react";
import { createServiceClient } from "@/lib/supabase/admin";
import { catalogueMediaUrl, isSupabaseConfigured } from "@/lib/supabase/env";
import type {
  Collection,
  Product,
  ProductMedia,
  ProductMediaType,
  ProductWithCollection,
} from "@/types/catalogue";

// Pure helpers live in catalogue-utils so client components can use them.
export {
  collectionHref,
  formatPrice,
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

const loadCatalogue = cache(async (): Promise<Catalogue> => {
  if (!isSupabaseConfigured || !process.env.SUPABASE_SECRET_KEY) {
    return { collections: [], products: [] };
  }
  const supabase = createServiceClient();

  const [collectionsResult, productsResult] = await Promise.all([
    supabase
      .from("collections")
      .select(
        "id, slug, name, tagline, headline, singular, description, hero_image_path, hero_image_alt, hero_image_cutout, hero_image_position, backdrop_path, featured, sort_order",
      )
      .order("sort_order")
      .order("name"),
    supabase
      .from("products")
      .select(
        "id, collection_id, slug, name, description, price, currency, featured, available, whatsapp_enabled, sort_order, created_at, fabrics, colours, sizes, product_media (path, alt, type, cutout, position, width, height, sort_order)",
      )
      .order("sort_order")
      .order("created_at", { ascending: false }),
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
          alt: row.hero_image_alt || row.name,
          cutout: row.hero_image_cutout,
          position: row.hero_image_position ?? undefined,
        }
      : undefined,
    backdrop: row.backdrop_path ? catalogueMediaUrl(row.backdrop_path) : undefined,
    featured: row.featured,
    sortOrder: row.sort_order ?? i,
  }));

  const byId = new Map(collections.map((c) => [c.id, c]));

  const products: ProductWithCollection[] = productsResult.data.flatMap((row) => {
    const collection = byId.get(row.collection_id);
    if (!collection) return [];
    const media: ProductMedia[] = [...row.product_media]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((m) => ({
        url: catalogueMediaUrl(m.path),
        alt: m.alt || row.name,
        type: m.type as ProductMediaType,
        cutout: m.cutout,
        position: m.position ?? undefined,
        sortOrder: m.sort_order,
      }));
    const product: Product = {
      id: row.id,
      collectionId: row.collection_id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      price: row.price ?? undefined,
      currency: "NGN",
      featured: row.featured,
      available: row.available,
      whatsappEnabled: row.whatsapp_enabled,
      createdAt: row.created_at,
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
