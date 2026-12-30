/*
 * Database rows → catalogue models. The only code that knows column names, so
 * components never see the shape of the database. Pure.
 */
import { resolveProductPricing, startingPrice, type RateCard } from "@/lib/pricing";
import { collectionImageAlt, productImageAlt } from "@/lib/seo/image-alt";
import { catalogueMediaUrl } from "@/lib/supabase/env";
import type {
  Collection,
  Product,
  ProductListItem,
  ProductMedia,
  ProductMediaType,
  ProductWithCollection,
} from "@/types/catalogue";

const MEDIA = "product_media (path, alt, type, cutout, position, sort_order)";

export const COLLECTION_COLUMNS =
  "id, slug, name, tagline, headline, singular, description, hero_image_path, hero_image_alt, hero_image_cutout, hero_image_position, backdrop_path, featured, sort_order, updated_at, seo_title, seo_description";

const LIST_BASE = `id, slug, name, price, whatsapp_enabled, garments, tiers, add_ons, collections!inner (name, slug, singular), ${MEDIA}`;
/** What a card shows. One photo per piece (the query limits the media rows). */
export const LIST_COLUMNS = `${LIST_BASE}, custom_price`;

/** Card columns plus everything a listing filters and sorts by, for the in-memory fallback. */
export const FULL_LIST_COLUMNS = `${LIST_COLUMNS}, description, fabrics, colours, sizes, featured, sort_order, created_at`;
/** The same, for a database without the custom-price migration either. */
export const LEGACY_LIST_COLUMNS = `${LIST_BASE}, description, fabrics, colours, sizes, featured, sort_order, created_at`;

const PRODUCT_BASE = `id, collection_id, slug, name, description, price, featured, available, whatsapp_enabled, created_at, updated_at, fabrics, colours, sizes, garments, tiers, add_ons, seo_title, seo_description, collections!inner (${COLLECTION_COLUMNS}), ${MEDIA}`;
export const PRODUCT_COLUMNS = `${PRODUCT_BASE}, custom_price`;
/** For a database without the custom-price migration. */
export const PRODUCT_COLUMNS_LEGACY = PRODUCT_BASE;

/* eslint-disable @typescript-eslint/no-explicit-any -- untyped Supabase rows */

export function toCollection(row: any): Collection {
  return {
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
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
    seo: {
      title: row.seo_title?.trim() || undefined,
      description: row.seo_description?.trim() || undefined,
    },
  };
}

function toMedia(row: any): ProductMedia[] {
  // Alt text is written by the admin when they bother to; otherwise it is
  // described from the piece (see lib/seo/image-alt.ts) — never "image1".
  return [...(row.product_media ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((m, i) => {
      const type = m.type as ProductMediaType;
      return {
        url: catalogueMediaUrl(m.path),
        alt: productImageAlt(
          { alt: m.alt, type, cutout: m.cutout },
          {
            name: row.name,
            collection: { name: row.collections.name, singular: row.collections.singular ?? undefined },
          },
          i,
        ),
        type,
        cutout: m.cutout,
        position: m.position ?? undefined,
        sortOrder: m.sort_order,
      };
    });
}

/** Rate-card pieces are priced by the rate card; the `price` column is for one-off pieces. */
function toPrice(row: any, rateCard: RateCard): Pick<Product, "price" | "pricing"> {
  const pricing = resolveProductPricing(
    {
      garments: row.garments ?? [],
      tiers: row.tiers ?? [],
      addOns: row.add_ons ?? [],
      customPrice: row.custom_price ?? null,
    },
    rateCard.items,
    rateCard.tiers,
  );
  return { pricing, price: (pricing ? startingPrice(pricing) : row.price) ?? undefined };
}

export function toListItem(row: any, rateCard: RateCard): ProductListItem {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    ...toPrice(row, rateCard),
    whatsappEnabled: row.whatsapp_enabled,
    collection: { name: row.collections.name, slug: row.collections.slug },
    media: toMedia(row).slice(0, 1),
  };
}

export function toProduct(row: any, rateCard: RateCard): ProductWithCollection {
  return {
    id: row.id,
    collectionId: row.collection_id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    ...toPrice(row, rateCard),
    currency: "NGN",
    featured: row.featured,
    available: row.available,
    whatsappEnabled: row.whatsapp_enabled,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    seo: {
      title: row.seo_title?.trim() || undefined,
      description: row.seo_description?.trim() || undefined,
    },
    options: { fabrics: row.fabrics, colours: row.colours, sizes: row.sizes },
    media: toMedia(row),
    collection: toCollection(row.collections),
  };
}
