import type { Metadata } from "next";
import { loadListing } from "@/lib/catalogue/listing";
import {
  catalogueQueryString,
  isFiltered,
  type CatalogueQuery,
  type RawParams,
} from "@/lib/catalogue/query";
import {
  collectionHref,
  getCollectionBySlug,
  getCollections,
  productHref,
} from "@/lib/data/catalogue";
import { hasPriceChoice } from "@/lib/data/catalogue-utils";
import { getSiteSettings } from "@/lib/data/site-settings";
import { LOCALE, SITE_NAME, canonicalUrl, robotsFor } from "@/lib/seo/config";
import {
  type PageKey,
  pageCopy,
  resolveCollectionSeo,
  resolveProductSeo,
} from "@/lib/seo/copy";
import { formatTitle } from "@/lib/seo/text";
import type { ProductWithCollection } from "@/types/catalogue";

/*
 * The single place page metadata is assembled. Pages call one of the
 * `…Metadata()` functions from generateMetadata() and never write <title>,
 * canonicals, Open Graph or Twitter tags themselves.
 *
 * Share images are not set here: each route segment has an
 * `opengraph-image.tsx` (see lib/seo/og-image.tsx) and Next.js wires it into
 * both og:image and twitter:image.
 */

interface MetadataInput {
  /** Final title text (already formatted). */
  title: string;
  description: string;
  /** Site-relative path; the canonical URL is derived from it. */
  path: string;
  /** The page's own canonical query string, for numbered pages of a listing. */
  query?: string;
  /** False for pages that must stay out of search results. */
  index?: boolean;
  /** Let crawlers follow the links of a page that isn't indexed itself. */
  follow?: boolean;
}

export function buildMetadata({
  title,
  description,
  path,
  query,
  index = true,
  follow = index,
}: MetadataInput): Metadata {
  const url = `${canonicalUrl(path)}${query ? `?${query}` : ""}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: robotsFor(index, follow),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: LOCALE,
      url,
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** Pages that exist but must not be indexed (404s, unpublished pieces). */
export function noIndexMetadata(): Metadata {
  return { robots: robotsFor(false) };
}

// ---- Static pages -------------------------------------------------------

const PAGE_PATH: Record<PageKey, string> = {
  home: "/",
  collections: "/collections",
  testimonials: "/testimonials",
  bespoke: "/bespoke",
  pricing: "/pricing",
  about: "/about",
  contact: "/contact",
};

export async function pageMetadata(key: PageKey): Promise<Metadata> {
  const [collections, settings] = await Promise.all([getCollections(), getSiteSettings()]);
  const copy = pageCopy(key, {
    collectionNames: collections.map((c) => c.name),
    locationLine: settings.locationLine,
  });
  return buildMetadata({
    title: formatTitle(copy.title),
    description: copy.description,
    path: PAGE_PATH[key],
  });
}

// ---- Catalogue entities -------------------------------------------------

export async function productMetadata(product: ProductWithCollection): Promise<Metadata> {
  const { locationLine } = await getSiteSettings();
  const seo = resolveProductSeo(
    { ...product, priceFrom: hasPriceChoice(product), fabrics: product.options.fabrics },
    locationLine,
  );
  return buildMetadata({
    title: seo.title,
    description: seo.description,
    path: productHref(product),
    index: product.available,
  });
}

/**
 * Which addresses of a listing search engines may index: the listing and its
 * numbered pages, each canonical to itself (page 2 is not a copy of page 1).
 * Searched, filtered and sorted views show the same pieces in another
 * arrangement, so they are `noindex, follow`.
 */
export function listingIndexing(query: CatalogueQuery) {
  const filtered = isFiltered(query);
  return {
    query: catalogueQueryString(query),
    index: !filtered,
    follow: true,
    pageSuffix: query.page > 1 ? ` (page ${query.page})` : "",
  };
}

export async function collectionPageMetadata(
  slug: string,
  params: RawParams = {},
): Promise<Metadata> {
  const collection = await getCollectionBySlug(slug);
  if (!collection) return noIndexMetadata();
  const [{ locationLine }, { query, facets }] = await Promise.all([
    getSiteSettings(),
    loadListing(params, collection.id),
  ]);
  const { pageSuffix, ...indexing } = listingIndexing(query);
  const seo = resolveCollectionSeo(collection, locationLine, facets.total);
  return buildMetadata({
    title: pageSuffix ? formatTitle(`${collection.name} Collection${pageSuffix}`) : seo.title,
    description: pageSuffix ? `Page ${query.page}. ${seo.description}` : seo.description,
    path: collectionHref(collection),
    ...indexing,
    // A collection with nothing to show yet is thin content: keep it out of
    // results (and the sitemap) until its first piece is published.
    index: indexing.index && facets.total > 0,
  });
}

export function searchMetadata(path: string): Metadata {
  return buildMetadata({
    title: formatTitle("Search the Collections"),
    description: `Search every ${SITE_NAME} piece by name, fabric, colour or price.`,
    path,
    index: false,
    follow: true,
  });
}
