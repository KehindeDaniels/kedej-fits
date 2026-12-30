import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { canonicalUrl, getSiteUrl, robotsFor } from "@/lib/seo/config";
import { buildCollectionJsonLd, buildProductJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata, listingIndexing } from "@/lib/seo/metadata";
import {
  PIECES_PER_SITEMAP,
  latestOf,
  needsIndex,
  parseSitemapFile,
  sitemapFiles,
  sitemapIndexXml,
  urlsetXml,
} from "@/lib/seo/sitemap";
import type { Collection, ProductWithCollection } from "@/types/catalogue";

const KEYS = [
  "NODE_ENV",
  "NEXT_PUBLIC_SITE_URL",
  "SITE_NOINDEX",
  "VERCEL_ENV",
  "VERCEL_URL",
  "VERCEL_PROJECT_PRODUCTION_URL",
];
const env = process.env as Record<string, string | undefined>;
const saved = Object.fromEntries(KEYS.map((key) => [key, env[key]]));

beforeEach(() => {
  for (const key of KEYS) delete env[key];
  env.NODE_ENV = "production";
  env.NEXT_PUBLIC_SITE_URL = "https://shop.test/";
});
afterEach(() => {
  for (const key of KEYS) {
    if (saved[key] === undefined) delete env[key];
    else env[key] = saved[key];
  }
});

test("canonical URLs have one form", () => {
  assert.equal(canonicalUrl("/"), "https://shop.test/");
  assert.equal(canonicalUrl("/collections/?utm_source=x#top"), "https://shop.test/collections");
});

test("without configuration, production falls back to an address that exists", () => {
  delete env.NEXT_PUBLIC_SITE_URL;
  assert.equal(getSiteUrl(), "https://kedej-fits.vercel.app");
});

test("previews and staging are never indexable", () => {
  env.VERCEL_ENV = "preview";
  assert.deepEqual(robotsFor(true), { index: false, follow: false });
  env.VERCEL_ENV = "production";
  env.SITE_NOINDEX = "1";
  assert.deepEqual(robotsFor(false, true), { index: false, follow: false });
});

test("numbered pages are indexed under their own address; filtered ones only followed", () => {
  const meta = (page: number, colour?: string) => {
    const { pageSuffix, ...rest } = listingIndexing({ sort: "featured", page, colour });
    assert.equal(pageSuffix !== "", page > 1);
    return buildMetadata({ title: "t", description: "d", path: "/collections/suits", ...rest });
  };
  assert.equal(meta(1).alternates?.canonical, "https://shop.test/collections/suits");
  assert.equal(meta(2).alternates?.canonical, "https://shop.test/collections/suits?page=2");
  assert.equal((meta(2).robots as { index: boolean }).index, true);
  assert.deepEqual(meta(1, "Navy").robots, { index: false, follow: true });
});

const collection: Collection = {
  id: "c1",
  name: "Agbada",
  slug: "agbada",
  tagline: "",
  headline: "Agbada, Reimagined",
  description: "",
  featured: true,
  sortOrder: 1,
  updatedAt: "2026-10-01T00:00:00Z",
  seo: {},
};
const product: ProductWithCollection = {
  id: "p1",
  collectionId: "c1",
  collection,
  name: "Slate Grand Agbada",
  slug: "slate",
  description: "A robe.",
  price: 250000,
  currency: "NGN",
  featured: false,
  available: true,
  whatsappEnabled: true,
  createdAt: "2026-10-01T00:00:00Z",
  updatedAt: "2026-10-01T00:00:00Z",
  seo: {},
  options: { fabrics: [], colours: [], sizes: [] },
  media: [],
};
type Offer = { price: number; availability: string };

test("a product's offer states its price and that it is made to order", () => {
  const offer = buildProductJsonLd(product, "Lagos, Nigeria").offers as Offer;
  assert.equal(offer.price, 250000);
  assert.equal(offer.availability, "https://schema.org/MadeToOrder");
});

test("a paused piece isn't offered as available; price on request has no offer at all", () => {
  const paused = buildProductJsonLd({ ...product, whatsappEnabled: false }, "").offers as Offer;
  assert.equal(paused.availability, "https://schema.org/OutOfStock");
  assert.equal("offers" in buildProductJsonLd({ ...product, price: undefined }, ""), false);
});

test("a later page of a collection numbers its pieces from where it starts", () => {
  const doc = buildCollectionJsonLd(collection, [product], "d", 2);
  assert.equal(doc.url, "https://shop.test/collections/agbada?page=2");
  const list = doc.mainEntity as { itemListElement: { position: number }[] };
  assert.equal(list.itemListElement[0].position, 25);
});

test("sitemap files cover every piece exactly once at any size", () => {
  assert.equal(needsIndex(PIECES_PER_SITEMAP), false);
  for (const pieces of [2501, 5000, 50_000]) {
    const batches = sitemapFiles(pieces)
      .map(parseSitemapFile)
      .flatMap((file) => (file?.kind === "pieces" ? [file.from] : []));
    assert.equal(batches.length, Math.ceil(pieces / PIECES_PER_SITEMAP));
    assert.deepEqual(batches, batches.map((_, i) => i * PIECES_PER_SITEMAP));
  }
  for (const bad of ["pieces-0.xml", "pieces-01.xml", "pieces-1", "../x", "pieces-99999.xml"]) {
    assert.equal(parseSitemapFile(bad), null, bad);
  }
});

test("sitemap XML escapes addresses and leaves out dates it doesn't have", () => {
  const xml = urlsetXml([
    { url: "https://x.test/?a=1&b=<2>" },
    { url: "https://x.test/b", lastModified: "2026-10-01" },
  ]);
  assert.ok(xml.includes("<loc>https://x.test/?a=1&amp;b=&lt;2&gt;</loc></url>"));
  assert.equal(xml.match(/<lastmod>/g)?.length, 1);
  assert.ok(
    sitemapIndexXml(["https://x.test/a.xml"]).includes(
      "<sitemap><loc>https://x.test/a.xml</loc></sitemap>",
    ),
  );
  assert.equal(latestOf([undefined, "2026-01-02", "2026-01-03", "2026-01-01"]), "2026-01-03");
});
