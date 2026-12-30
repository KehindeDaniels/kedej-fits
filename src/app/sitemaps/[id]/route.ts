import { notFound } from "next/navigation";
import { getPublishedProductCount } from "@/lib/data/catalogue";
import { isIndexingAllowed } from "@/lib/seo/config";
import { needsIndex, parseSitemapFile, sitemapFiles, urlsetXml } from "@/lib/seo/sitemap";
import { pageEntries, pieceEntries, xmlResponse } from "@/lib/seo/sitemap-entries";

/** The files listed by /sitemap.xml: built on first request, then cached until the catalogue changes. */
export const dynamic = "force-static";
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const file = parseSitemapFile(id);
  if (!file || !isIndexingAllowed()) notFound();
  const pieces = await getPublishedProductCount();
  if (!needsIndex(pieces) || !sitemapFiles(pieces).includes(id)) notFound();
  return xmlResponse(
    urlsetXml(file.kind === "pages" ? await pageEntries() : await pieceEntries(file.from)),
  );
}
