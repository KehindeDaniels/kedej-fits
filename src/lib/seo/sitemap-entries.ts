import "server-only";

import { getCollectionActivity, getSitemapBatch } from "@/lib/data/catalogue";
import { absoluteUrl, canonicalUrl } from "@/lib/seo/config";
import { PIECES_PER_SITEMAP, latestOf, type SitemapEntry } from "@/lib/seo/sitemap";

/*
 * What the sitemap lists, straight from the database, by the same rules as the
 * pages' own robots tags: published pieces, collections that have at least
 * one, and the site's fixed pages. A failed read throws, so an outage keeps the
 * last good sitemap instead of publishing an empty one.
 */

/** Pages with no data behind their content carry no date rather than a made-up one. */
const FIXED_PAGES = ["/bespoke", "/pricing", "/testimonials", "/about", "/contact"];

export async function pageEntries(): Promise<SitemapEntry[]> {
  const collections = (await getCollectionActivity()).filter((c) => c.pieces > 0);
  const changed = latestOf(collections.flatMap((c) => [c.updatedAt, c.latestPieceAt]));
  return [
    { url: canonicalUrl("/"), lastModified: changed },
    { url: canonicalUrl("/collections"), lastModified: changed },
    ...collections.map((c) => ({
      url: canonicalUrl(`/collections/${c.slug}`),
      lastModified: latestOf([c.updatedAt, c.latestPieceAt]),
    })),
    ...FIXED_PAGES.map((path) => ({ url: canonicalUrl(path) })),
  ];
}

export async function pieceEntries(from: number): Promise<SitemapEntry[]> {
  return (await getSitemapBatch(from, PIECES_PER_SITEMAP)).map((piece) => ({
    url: canonicalUrl(piece.path),
    lastModified: piece.updatedAt,
    images: piece.images.map(absoluteUrl),
  }));
}

export function xmlResponse(xml: string) {
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
