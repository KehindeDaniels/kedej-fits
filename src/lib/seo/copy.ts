/*
 * Generated SEO copy — the fallback used whenever an editor hasn't written a
 * title or description. Pure functions with no server dependencies, so the
 * admin's live SEO preview shows exactly what the site will publish.
 *
 * Precedence everywhere:  editor's SEO field  →  generated here  →  site default.
 */
import { SITE_NAME, SITE_TAGLINE } from "@/lib/seo/config";
import {
  DESCRIPTION_MAX,
  clean,
  formatTitle,
  joinList,
  mentions,
  realOptions,
  summarise,
} from "@/lib/seo/text";

const ensureStop = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

/** Add sentences in priority order while they still fit the target length. */
function compose(sentences: (string | false | undefined)[], max = DESCRIPTION_MAX) {
  let out = "";
  for (const s of sentences) {
    if (!s) continue;
    const next = out ? `${out} ${s}` : s;
    if (next.length > max && out) continue;
    out = next;
  }
  return summarise(out, max);
}

/** "Lagos, Nigeria" → "Lagos" for running copy. */
export function cityOf(locationLine: string) {
  return clean(locationLine).split(",")[0] || "Lagos";
}

// ---- Products -----------------------------------------------------------

export interface ProductCopyInput {
  name: string;
  description: string;
  price?: number | null;
  /** The price is the lowest of several (rate-card tiers). */
  priceFrom?: boolean;
  fabrics?: string[];
  collection: { name: string; singular?: string | null };
  seo?: { title?: string; description?: string };
}

export function generateProductTitle(p: Pick<ProductCopyInput, "name" | "collection">) {
  // "Brocade Agbada" already says Agbada; "Midnight Two-Piece" doesn't say Suits.
  return mentions(p.name, p.collection.name, p.collection.singular ?? undefined)
    ? p.name
    : `${p.name} — ${p.collection.name}`;
}

export function generateProductDescription(p: ProductCopyInput, locationLine: string) {
  const lead = clean(p.description);
  const fabrics = realOptions(p.fabrics ?? []).slice(0, 3);
  const priced = p.price
    ? `${p.priceFrom ? "From " : ""}₦${p.price.toLocaleString("en-NG")}.`
    : "Price on request.";
  if (lead.length >= 90) return summarise(lead);
  return compose([
    ensureStop(lead || `${p.name} from the ${p.collection.name} collection`),
    `Made to order by ${SITE_NAME} in ${cityOf(locationLine)}.`,
    fabrics.length > 0 && `Choose ${joinList(fabrics)}.`,
    priced,
    "Order on WhatsApp.",
  ]);
}

/** The title/description a product will publish, and where each came from. */
export function resolveProductSeo(p: ProductCopyInput, locationLine: string) {
  const customTitle = clean(p.seo?.title);
  const customDescription = clean(p.seo?.description);
  return {
    title: formatTitle(customTitle || generateProductTitle(p)),
    description: customDescription || generateProductDescription(p, locationLine),
    titleIsCustom: Boolean(customTitle),
    descriptionIsCustom: Boolean(customDescription),
  };
}

// ---- Collections --------------------------------------------------------

export interface CollectionCopyInput {
  name: string;
  tagline: string;
  description: string;
  seo?: { title?: string; description?: string };
}

export function generateCollectionTitle(c: Pick<CollectionCopyInput, "name">) {
  return `${c.name} Collection — Bespoke Menswear`;
}

export function generateCollectionDescription(
  c: CollectionCopyInput,
  locationLine: string,
  pieceCount?: number,
) {
  const lead = clean(c.description);
  if (lead.length >= 90) return summarise(lead);
  return compose([
    lead ? ensureStop(lead) : c.tagline ? ensureStop(clean(c.tagline)) : undefined,
    pieceCount
      ? `${pieceCount} ${pieceCount === 1 ? "piece" : "pieces"} in the ${c.name} collection, made to order in ${cityOf(locationLine)}.`
      : `The ${c.name} collection by ${SITE_NAME}, made to order in ${cityOf(locationLine)}.`,
    "Order on WhatsApp.",
  ]);
}

export function resolveCollectionSeo(
  c: CollectionCopyInput,
  locationLine: string,
  pieceCount?: number,
) {
  const customTitle = clean(c.seo?.title);
  const customDescription = clean(c.seo?.description);
  return {
    title: formatTitle(customTitle || generateCollectionTitle(c)),
    description:
      customDescription || generateCollectionDescription(c, locationLine, pieceCount),
    titleIsCustom: Boolean(customTitle),
    descriptionIsCustom: Boolean(customDescription),
  };
}

// ---- Static pages -------------------------------------------------------

export type PageKey =
  | "home"
  | "collections"
  | "testimonials"
  | "bespoke"
  | "pricing"
  | "about"
  | "journal"
  | "contact";

export interface PageCopyContext {
  /** Names of the live collections, in display order. */
  collectionNames: string[];
  locationLine: string;
}

/**
 * Title and description per static page. Collection names come from the
 * catalogue, so a new collection appears in the copy without a code change.
 */
export function pageCopy(key: PageKey, ctx: PageCopyContext) {
  const city = cityOf(ctx.locationLine);
  const names = ctx.collectionNames;
  const range =
    names.length > 3 ? `${names.slice(0, 3).join(", ")} and more` : joinList(names);
  const copy: Record<PageKey, { title: string; description: string }> = {
    home: {
      title: `${SITE_TAGLINE} in ${city}`,
      description: summarise(
        `${SITE_NAME} is a ${city} house for bespoke Nigerian menswear${range ? ` — ${range}` : ""}, made to your measure and ordered through WhatsApp.`,
      ),
    },
    collections: {
      title: "Bespoke Menswear Collections",
      description: compose([
        range
          ? `Explore the ${SITE_NAME} collections — ${range}.`
          : `Explore the ${SITE_NAME} collections.`,
        `Every piece is made to order in ${city}, cut to your measure.`,
      ]),
    },
    testimonials: {
      title: "Client Testimonials",
      description: `See ${SITE_NAME} pieces as clients wear them — real stories and photos of bespoke Nigerian menswear, shared by the men who commissioned it.`,
    },
    bespoke: {
      title: `Bespoke Tailoring in ${city}`,
      description: `Commission a made-to-measure piece from ${SITE_NAME}: choose your fabric, colour and fit, share your measurements, and order through WhatsApp.`,
    },
    pricing: {
      title: "Pricing — Bronze, Silver & Gold",
      description: `Explore ${SITE_NAME} pricing: starting prices for suits, kaftans and separates in Bronze, Silver and Gold, and the made-to-order designs that match, each at its own price — ${city}.`,
    },
    about: {
      title: `About ${SITE_NAME} — ${city} Menswear House`,
      description: `${SITE_NAME} is a bespoke menswear house in ${ctx.locationLine || city}, tailoring Nigerian menswear with African heritage and modern precision.`,
    },
    journal: {
      title: "Journal — Style, Fabric & Fittings",
      description: `Stories on fabric, modern African menswear and what to expect at a bespoke fitting, from the ${SITE_NAME} atelier.`,
    },
    contact: {
      title: `Contact ${SITE_NAME} — WhatsApp & Studio`,
      description: `Message ${SITE_NAME} on WhatsApp or visit the ${city} studio by appointment to talk fabric, fit and your next bespoke piece.`,
    },
  };
  return copy[key];
}
