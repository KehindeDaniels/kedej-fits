import { getPublishedProductCount } from "@/lib/data/catalogue";
import { canonicalUrl, isIndexingAllowed } from "@/lib/seo/config";
import { needsIndex, sitemapFiles, sitemapIndexXml, urlsetXml } from "@/lib/seo/sitemap";
import { pageEntries, pieceEntries, xmlResponse } from "@/lib/seo/sitemap-entries";

/*
 * One file while the catalogue is small; an index of files (app/sitemaps) once
 * it isn't. A route handler rather than app/sitemap.ts because that convention
 * can't switch between the two at the same address.
 *
 * Cached like a page: refreshed when an admin save expires the catalogue tags.
 */
export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  // Staging and previews advertise nothing.
  if (!isIndexingAllowed()) return xmlResponse(urlsetXml([]));

  const pieces = await getPublishedProductCount();
  if (needsIndex(pieces)) {
    return xmlResponse(
      sitemapIndexXml(sitemapFiles(pieces).map((file) => canonicalUrl(`/sitemaps/${file}`))),
    );
  }
  const [pages, products] = await Promise.all([pageEntries(), pieceEntries(0)]);
  return xmlResponse(urlsetXml([...pages, ...products]));
}
