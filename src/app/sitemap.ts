import type { MetadataRoute } from "next";
import { getCollections, getProducts, collectionHref, productHref } from "@/lib/data/catalogue";
import { absoluteUrl, canonicalUrl, isIndexingAllowed } from "@/lib/seo/config";

/*
 * Generated from the database on every revalidation, so a new product or
 * collection appears the moment an admin saves it. Mirrors the indexing rules
 * used for page metadata: published (available) pieces, and collections that
 * have at least one — nothing else.
 *
 * lastModified comes from the rows' updated_at. Pages with no data behind
 * their content (about, bespoke, …) get no lastModified rather than a
 * made-up "today".
 */

const latest = (dates: string[]) =>
  dates.length > 0 ? new Date(Math.max(...dates.map((d) => Date.parse(d)))) : undefined;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Staging and previews advertise nothing.
  if (!isIndexingAllowed()) return [];

  const [collections, products] = await Promise.all([getCollections(), getProducts()]);

  const collectionEntries: MetadataRoute.Sitemap = collections.flatMap((collection) => {
    const pieces = products.filter((p) => p.collectionId === collection.id);
    if (pieces.length === 0) return [];
    return [
      {
        url: canonicalUrl(collectionHref(collection)),
        lastModified: latest([collection.updatedAt, ...pieces.map((p) => p.updatedAt)]),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      },
    ];
  });

  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: canonicalUrl(productHref(product)),
    lastModified: new Date(product.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
    images: product.media.map((m) => absoluteUrl(m.url)),
  }));

  const catalogueChanged = latest([
    ...collections.map((c) => c.updatedAt),
    ...products.map((p) => p.updatedAt),
  ]);

  return [
    { url: canonicalUrl("/"), lastModified: catalogueChanged, changeFrequency: "weekly", priority: 1 },
    { url: canonicalUrl("/collections"), lastModified: catalogueChanged, changeFrequency: "weekly", priority: 0.9 },
    ...collectionEntries,
    ...productEntries,
    { url: canonicalUrl("/bespoke"), changeFrequency: "yearly", priority: 0.7 },
    { url: canonicalUrl("/pricing"), changeFrequency: "monthly", priority: 0.7 },
    { url: canonicalUrl("/testimonials"), changeFrequency: "weekly", priority: 0.6 },
    { url: canonicalUrl("/about"), changeFrequency: "yearly", priority: 0.5 },
    { url: canonicalUrl("/journal"), changeFrequency: "monthly", priority: 0.4 },
    { url: canonicalUrl("/contact"), changeFrequency: "yearly", priority: 0.5 },
  ];
}
