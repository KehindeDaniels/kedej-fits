import { SITE_NAME, absoluteUrl, canonicalUrl, getSiteUrl } from "@/lib/seo/config";
import { cityOf, resolveProductSeo } from "@/lib/seo/copy";
import { clean } from "@/lib/seo/text";
import { collectionHref, displayPrice, hasPriceChoice, productHref } from "@/lib/data/catalogue-utils";
import { PAGE_SIZE } from "@/lib/catalogue/query";
import { instagramUrl, tiktokUrl, type SiteSettings } from "@/lib/site-settings";
import type { Collection, ProductListItem, ProductWithCollection } from "@/types/catalogue";

/*
 * Structured data (schema.org JSON-LD). Rules this file holds to:
 *   - Only facts that exist in the data: no invented prices, ratings, reviews,
 *     SKUs or addresses. If a field is unknown it is omitted.
 *   - Everything marked up is also visible on the page.
 *   - Builders return plain objects; <JsonLd> is the only place they become HTML.
 *
 * Not emitted, deliberately: aggregateRating / review. Client testimonials
 * carry no star rating (Google requires one for review markup) and aren't
 * about one specific product, so marking them up would be fabricated.
 */

type Json = Record<string, unknown>;

const orgId = () => `${getSiteUrl()}/#organization`;
const siteId = () => `${getSiteUrl()}/#website`;

/** Renders one or more entities as a single JSON-LD script (server-rendered). */
export function JsonLd({ data }: { data: Json | Json[] }) {
  const doc = Array.isArray(data)
    ? { "@context": "https://schema.org", "@graph": data }
    : { "@context": "https://schema.org", ...data };
  return (
    <script
      type="application/ld+json"
      // `<` is escaped so page text can never close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(doc).replace(/</g, "\\u003c") }}
    />
  );
}

/** Drop undefined/empty values so no property is ever emitted blank. */
function compact(obj: Json): Json {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([, v]) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0),
    ),
  );
}

// ---- Organisation / website --------------------------------------------

/** "Lagos, Nigeria" → only the parts we can honestly state. */
function postalAddress(settings: SiteSettings) {
  const line = settings.locationLine;
  const locality = /lagos/i.test(line) ? "Lagos" : undefined;
  const country = /nigeria/i.test(line) ? "NG" : undefined;
  if (!locality && !country) return undefined;
  return compact({
    "@type": "PostalAddress",
    addressLocality: locality ?? cityOf(line),
    addressCountry: country,
  });
}

export function buildOrganizationJsonLd(settings: SiteSettings, description: string): Json[] {
  const sameAs = [instagramUrl(settings.instagram), tiktokUrl(settings.tiktok)].filter(Boolean);
  const telephone = settings.phone
    ? `+${settings.phone.replace(/\D/g, "")}`
    : `+${settings.whatsappNumber}`;
  return [
    compact({
      // A made-to-order clothing house with a studio (by appointment), not a
      // walk-in shop — ClothingStore is the closest accurate LocalBusiness type.
      "@type": ["ClothingStore", "Organization"],
      "@id": orgId(),
      name: SITE_NAME,
      url: canonicalUrl("/"),
      description,
      image: absoluteUrl("/images/hero/hero-scene.png"),
      email: settings.email,
      telephone,
      address: postalAddress(settings),
      contactPoint: compact({
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone,
        email: settings.email,
        url: `https://wa.me/${settings.whatsappNumber}`,
      }),
      sameAs,
    }),
    {
      "@type": "WebSite",
      "@id": siteId(),
      url: canonicalUrl("/"),
      name: SITE_NAME,
      publisher: { "@id": orgId() },
    },
  ];
}

// ---- Breadcrumbs --------------------------------------------------------

export interface Crumb {
  name: string;
  /** Site-relative path. */
  path: string;
}

/** Home → Collections → Collection [→ Product]. One source for the visible trail and the JSON-LD. */
export function buildCollectionBreadcrumbs(
  collection: Pick<Collection, "name" | "slug">,
  product?: Pick<ProductWithCollection, "name" | "slug">,
): Crumb[] {
  const trail: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Collections", path: "/collections" },
    { name: collection.name, path: collectionHref(collection) },
  ];
  if (product) {
    trail.push({ name: product.name, path: `${collectionHref(collection)}/${product.slug}` });
  }
  return trail;
}

export function buildBreadcrumbJsonLd(trail: Crumb[]): Json {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: canonicalUrl(crumb.path),
    })),
  };
}

// ---- Product ------------------------------------------------------------

export function buildProductJsonLd(product: ProductWithCollection, locationLine: string): Json {
  const url = canonicalUrl(productHref(product));
  const seo = resolveProductSeo(
    { ...product, priceFrom: hasPriceChoice(product), fabrics: product.options.fabrics },
    locationLine,
  );
  // Nothing is held in stock: every piece is cut after it is ordered. A piece
  // that isn't taking orders says so on the page too.
  const availability =
    product.available && product.whatsappEnabled
      ? "https://schema.org/MadeToOrder"
      : "https://schema.org/OutOfStock";
  const price = displayPrice(product);
  return compact({
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    // The visible description when there is one; otherwise the same generated copy as the meta description.
    description: clean(product.description) || seo.description,
    url,
    image: product.media.map((m) => absoluteUrl(m.url)),
    category: product.collection.name,
    brand: { "@type": "Brand", name: SITE_NAME },
    // One Offer, at the price the page opens on (each design has one tier and
    // one price). Only when a price is published: "Price on request" pieces have
    // no price to state, so they carry no Offer rather than a made-up one.
    // Orders are taken over WhatsApp; the Offer points at the product page,
    // where that conversation starts.
    offers: price
      ? {
          "@type": "Offer",
          url,
          price,
          priceCurrency: product.currency,
          availability,
          itemCondition: "https://schema.org/NewCondition",
          seller: { "@id": orgId() },
        }
      : undefined,
  });
}

// ---- Collections --------------------------------------------------------

function itemList(items: { name: string; path: string }[], offset = 0) {
  return {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: offset + i + 1,
      url: canonicalUrl(item.path),
      name: item.name,
    })),
  };
}

export function buildCollectionJsonLd(
  collection: Collection,
  products: ProductListItem[],
  description: string,
  page = 1,
): Json {
  const url = `${canonicalUrl(collectionHref(collection))}${page > 1 ? `?page=${page}` : ""}`;
  return {
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    name: `${collection.name} Collection`,
    description,
    url,
    isPartOf: { "@id": siteId() },
    mainEntity: itemList(
      products.map((p) => ({ name: p.name, path: productHref(p) })),
      (page - 1) * PAGE_SIZE,
    ),
  };
}

export function buildCollectionsIndexJsonLd(collections: Collection[], description: string): Json {
  return {
    "@type": "CollectionPage",
    name: "Collections",
    description,
    url: canonicalUrl("/collections"),
    isPartOf: { "@id": siteId() },
    mainEntity: itemList(collections.map((c) => ({ name: c.name, path: collectionHref(c) }))),
  };
}
