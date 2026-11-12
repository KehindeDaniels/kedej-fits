import type { Metadata } from "next";
import {
  collectionHref,
  getCollections,
  getProductsByCollection,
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
import type { Collection, ProductWithCollection } from "@/types/catalogue";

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
  /** False for pages that must stay out of search results. */
  index?: boolean;
}

export function buildMetadata({ title, description, path, index = true }: MetadataInput): Metadata {
  const url = canonicalUrl(path);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: robotsFor(index),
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
  journal: "/journal",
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

export async function collectionMetadata(collection: Collection): Promise<Metadata> {
  const [{ locationLine }, products] = await Promise.all([
    getSiteSettings(),
    getProductsByCollection(collection),
  ]);
  const seo = resolveCollectionSeo(collection, locationLine, products.length);
  return buildMetadata({
    title: seo.title,
    description: seo.description,
    path: collectionHref(collection),
    // A collection with nothing to show yet is thin content: keep it out of
    // results (and the sitemap) until its first piece is published.
    index: products.length > 0,
  });
}
