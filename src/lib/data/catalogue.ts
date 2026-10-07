import type {
  Collection,
  Product,
  ProductMedia,
  ProductWithCollection,
} from "@/types/catalogue";

/*
 * Mock catalogue in the shape of the Supabase tables (brief §7). Pages only
 * read through the async getters below, so moving to Supabase swaps the
 * bodies of those functions and nothing else.
 *
 * Imagery is temporary: collection plates reuse the hero model cutouts and
 * the craft-section garments. Collections without imagery (Kaftans, Shirts)
 * fall back to a typographic plate until photography exists.
 */

const COLLECTIONS: Collection[] = [
  {
    id: "col-native",
    name: "Native",
    slug: "native",
    tagline: "Cultural elegance for life’s special moments.",
    headline: "Heritage, Worn with Intent.",
    description:
      "Traditional African expression interpreted through contemporary tailoring.",
    heroImage: {
      url: "/images/hero/model-agbada-sitting.png",
      alt: "A man seated in a brown embroidered Agbada and matching fila",
      position: "50% 0%",
    },
    backdrop: "/images/collections/native/backdrop.webp",
    featured: true,
    sortOrder: 1,
  },
  {
    id: "col-suits",
    name: "Suits",
    slug: "suits",
    tagline: "Timeless tailoring for the modern man.",
    headline: "Modern Tailoring for the Modern Man.",
    singular: "Suit",
    description: "Modern tailoring, precision, confidence.",
    heroImage: {
      url: "/images/hero/model-suit-standing.png",
      alt: "A man in a dark tailored suit with a silk pocket square",
      position: "50% 4%",
    },
    backdrop: "/images/collections/suits/backdrop.webp",
    featured: true,
    sortOrder: 2,
  },
  {
    id: "col-senator",
    name: "Senator",
    slug: "senator",
    tagline: "Refined tradition for everyday distinction.",
    headline: "Refined Tradition, Everyday Distinction.",
    singular: "Senator",
    description: "Modern heritage and refined traditional tailoring.",
    heroImage: {
      url: "/images/hero/model-senator-standing.png",
      alt: "A man in an ivory Senator with fine embroidery at the placket",
      position: "50% 4%",
    },
    backdrop: "/images/collections/senator/backdrop.webp",
    featured: true,
    sortOrder: 3,
  },
  {
    id: "col-agbada",
    name: "Agbada",
    slug: "agbada",
    tagline: "Royal presence. Modern expression.",
    headline: "Royal Presence. Modern Expression.",
    singular: "Agbada",
    description:
      "The full three-piece Agbada — grand drape, hand-finished embroidery, made for ceremony.",
    heroImage: {
      url: "/images/collections/native/garment.webp",
      alt: "A brown embroidered Agbada on a tailor’s form",
      cutout: true,
    },
    backdrop: "/images/collections/native/backdrop.webp",
    featured: true,
    sortOrder: 4,
  },
  {
    id: "col-kaftans",
    name: "Kaftans",
    slug: "kaftans",
    tagline: "Effortless style for every occasion.",
    headline: "Effortless, for Every Occasion.",
    singular: "Kaftan",
    description: "Clean-lined kaftans for daytime ceremony and quiet occasions.",
    featured: true,
    sortOrder: 5,
  },
  {
    id: "col-shirts",
    name: "Shirts",
    slug: "shirts",
    tagline: "The foundation of every look.",
    headline: "The Foundation of Every Look.",
    singular: "Shirt",
    description: "Tailored shirts cut to pair with suits and native wear alike.",
    featured: false,
    sortOrder: 6,
  },
];

const media = (
  url: string,
  alt: string,
  extra: Partial<ProductMedia> = {},
): ProductMedia[] => [
  { url, alt, type: "hero", sortOrder: 0, cutout: true, ...extra },
];

/* Slugs match the existing /styles/[slug] pages so featured cards link through. */
const PRODUCTS: Product[] = [
  {
    id: "prd-brocade-agbada",
    collectionId: "col-native",
    name: "Brocade Agbada",
    slug: "brocade-agbada",
    description:
      "A full-drape Agbada in hand-embroidered brocade, cut for ceremony and built to move.",
    price: 185000,
    currency: "NGN",
    featured: true,
    available: true,
    whatsappEnabled: true,
    createdAt: "2026-09-20",
    media: media(
      "/images/collections/native/garment.webp",
      "Brocade Agbada on a tailor’s form, embroidered bib and flowing sleeves",
    ),
  },
  {
    id: "prd-charcoal-three-piece",
    collectionId: "col-suits",
    name: "Charcoal Three-Piece",
    slug: "charcoal-three-piece",
    description: "A three-piece for the room that needs no introduction.",
    price: 260000,
    currency: "NGN",
    featured: true,
    available: true,
    whatsappEnabled: true,
    createdAt: "2026-09-22",
    media: media(
      "/images/collections/suits/garment.webp",
      "Charcoal pinstripe three-piece suit on a tailor’s form",
    ),
  },
  {
    id: "prd-classic-senator",
    collectionId: "col-senator",
    name: "Classic Senator",
    slug: "classic-senator",
    description:
      "The Senator, reworked — clean lines, structured collar, modern heritage.",
    price: 110000,
    currency: "NGN",
    featured: true,
    available: true,
    whatsappEnabled: true,
    createdAt: "2026-09-24",
    media: media(
      "/images/collections/senator/garment.webp",
      "Ivory Senator with an embroidered placket on a tailor’s form",
    ),
  },
  {
    id: "prd-midnight-two-piece",
    collectionId: "col-suits",
    name: "Midnight Two-Piece",
    slug: "midnight-two-piece",
    description:
      "A precision-tailored two-piece in Italian wool — one button, sharp shoulder, full canvas.",
    price: 220000,
    currency: "NGN",
    featured: false,
    available: true,
    whatsappEnabled: true,
    createdAt: "2026-09-18",
    media: media(
      "/images/hero/model-suit-standing.png",
      "A man in the Midnight Two-Piece with a silk pocket square",
      { cutout: false, type: "model", position: "50% 6%" },
    ),
  },
  {
    id: "prd-linen-senator",
    collectionId: "col-senator",
    name: "Linen Senator",
    slug: "linen-senator",
    description: "Lightweight linen Senator for warm-weather occasions.",
    price: 98000,
    currency: "NGN",
    featured: false,
    available: true,
    whatsappEnabled: true,
    createdAt: "2026-09-16",
    media: media(
      "/images/hero/model-senator-standing.png",
      "A man in an ivory linen Senator",
      { cutout: false, type: "model", position: "50% 6%" },
    ),
  },
  {
    id: "prd-ivory-kaftan",
    collectionId: "col-kaftans",
    name: "Ivory Kaftan",
    slug: "ivory-kaftan",
    description:
      "Understated native wear in raw silk ivory — for daytime ceremony and quiet occasions.",
    price: 95000,
    currency: "NGN",
    featured: false,
    available: true,
    whatsappEnabled: true,
    createdAt: "2026-09-14",
    media: [],
  },
];

const bySortOrder = (a: Collection, b: Collection) => a.sortOrder - b.sortOrder;

export async function getCollections() {
  return [...COLLECTIONS].sort(bySortOrder);
}

export async function getFeaturedCollections() {
  return COLLECTIONS.filter((c) => c.featured).sort(bySortOrder);
}

export async function getCollectionBySlug(slug: string) {
  return COLLECTIONS.find((c) => c.slug === slug);
}

function withCollection(products: Product[]): ProductWithCollection[] {
  return products.flatMap((product) => {
    const collection = COLLECTIONS.find((c) => c.id === product.collectionId);
    return collection ? [{ ...product, collection }] : [];
  });
}

export async function getProducts() {
  return withCollection(PRODUCTS.filter((p) => p.available));
}

export async function getProductById(id: string) {
  return withCollection(PRODUCTS.filter((p) => p.id === id))[0];
}

export async function getFeaturedProducts(
  limit = 6,
): Promise<ProductWithCollection[]> {
  return withCollection(
    PRODUCTS.filter((p) => p.featured && p.available).slice(0, limit),
  );
}

export async function getProductsByCollection(
  collection: Collection,
): Promise<ProductWithCollection[]> {
  return PRODUCTS.filter(
    (p) => p.collectionId === collection.id && p.available,
  ).map((product) => ({ ...product, collection }));
}

/** Product detail still lives at /styles/[slug]; moves to /collections/[c]/[p] with the product page. */
export function productHref(product: Product) {
  return `/styles/${product.slug}`;
}

export function collectionHref(collection: Collection) {
  return `/collections/${collection.slug}`;
}

export function formatPrice(price?: number) {
  return price ? `₦${price.toLocaleString("en-NG")}` : "Price on request";
}

export function heroMedia(product: Product): ProductMedia | undefined {
  return [...product.media].sort((a, b) => a.sortOrder - b.sortOrder)[0];
}
