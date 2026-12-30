/*
 * Sitemap XML (sitemaps.org 0.9, with Google's image extension). Pure: what
 * goes in comes from lib/seo/sitemap-entries.ts.
 */

/** The protocol's ceiling is 50,000; a small file regenerates fast after a save. */
export const PIECES_PER_SITEMAP = 2500;

export interface SitemapEntry {
  url: string;
  /** ISO timestamp from the data. Omitted when nothing records one; never "today". */
  lastModified?: string;
  images?: string[];
}

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const HEADER = '<?xml version="1.0" encoding="UTF-8"?>';
const NS = "http://www.sitemaps.org/schemas/sitemap/0.9";
const loc = (url: string) => `<loc>${escapeXml(url)}</loc>`;
const lastmod = (at?: string) =>
  at && !Number.isNaN(Date.parse(at)) ? `<lastmod>${new Date(at).toISOString()}</lastmod>` : "";

export function urlsetXml(entries: SitemapEntry[]): string {
  const urls = entries.map(
    ({ url, lastModified, images = [] }) =>
      `<url>${loc(url)}${lastmod(lastModified)}${images
        .map((image) => `<image:image><image:loc>${escapeXml(image)}</image:loc></image:image>`)
        .join("")}</url>`,
  );
  return [
    HEADER,
    `<urlset xmlns="${NS}" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`,
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

export function sitemapIndexXml(urls: string[]): string {
  return [
    HEADER,
    `<sitemapindex xmlns="${NS}">`,
    ...urls.map((url) => `<sitemap>${loc(url)}</sitemap>`),
    "</sitemapindex>",
    "",
  ].join("\n");
}

/** Whether the site has outgrown one file. */
export const needsIndex = (pieces: number) => pieces > PIECES_PER_SITEMAP;

/** File names under /sitemaps/ for a catalogue of this size. */
export function sitemapFiles(pieces: number): string[] {
  const batches = Math.ceil(pieces / PIECES_PER_SITEMAP);
  return ["pages.xml", ...Array.from({ length: batches }, (_, i) => `pieces-${i + 1}.xml`)];
}

/** "pages.xml" → pages; "pieces-3.xml" → the third batch; anything else is not a sitemap. */
export function parseSitemapFile(file: string): { kind: "pages" } | { kind: "pieces"; from: number } | null {
  if (file === "pages.xml") return { kind: "pages" };
  const batch = /^pieces-([1-9]\d{0,3})\.xml$/.exec(file)?.[1];
  return batch ? { kind: "pieces", from: (Number(batch) - 1) * PIECES_PER_SITEMAP } : null;
}

/** The most recent of some ISO timestamps. */
export function latestOf(dates: (string | undefined)[]): string | undefined {
  return dates
    .filter((d): d is string => !!d)
    .reduce<string | undefined>((a, b) => (a && Date.parse(a) >= Date.parse(b) ? a : b), undefined);
}
