import type { Style } from "@/types/style";

/**
 * Mock catalogue data (brief §114 Phase 2 — static prototype before Supabase
 * in Phase 5). Every image reuses crops of the single hero plate we have;
 * see PRODUCT.md "Evidence on Hand" — replace with real per-style
 * photography before this becomes live data.
 */
const HERO_IMAGE = "/images/hero/hero-scene.png";

export const STYLES: Style[] = [
  {
    id: "native-01",
    slug: "brocade-agbada",
    name: "Brocade Agbada",
    category: "native",
    description:
      "A full-drape Agbada in hand-embroidered brocade, cut for ceremony and built to move.",
    price: 185000,
    currency: "NGN",
    isFeatured: true,
    hasInteractiveStory: true,
    image: { url: HERO_IMAGE, alt: "Brocade Agbada", objectPosition: "22% 30%" },
  },
  {
    id: "native-02",
    slug: "ivory-kaftan",
    name: "Ivory Kaftan",
    category: "native",
    description:
      "Understated native wear in raw silk ivory — for daytime ceremony and quiet occasions.",
    price: 95000,
    currency: "NGN",
    image: { url: HERO_IMAGE, alt: "Ivory Kaftan", objectPosition: "10% 35%" },
  },
  {
    id: "suits-01",
    slug: "midnight-two-piece",
    name: "Midnight Two-Piece",
    category: "suits",
    description:
      "A precision-tailored two-piece in Italian wool — one button, sharp shoulder, full canvas.",
    price: 220000,
    currency: "NGN",
    isFeatured: true,
    hasInteractiveStory: true,
    image: { url: HERO_IMAGE, alt: "Midnight Two-Piece Suit", objectPosition: "62% 20%" },
  },
  {
    id: "suits-02",
    slug: "charcoal-three-piece",
    name: "Charcoal Three-Piece",
    category: "suits",
    description: "A three-piece for the room that needs no introduction.",
    price: 260000,
    currency: "NGN",
    image: { url: HERO_IMAGE, alt: "Charcoal Three-Piece Suit", objectPosition: "55% 15%" },
  },
  {
    id: "senator-01",
    slug: "classic-senator",
    name: "Classic Senator",
    category: "senator",
    description:
      "The Senator, reworked — clean lines, structured collar, modern heritage.",
    price: 110000,
    currency: "NGN",
    isFeatured: true,
    hasInteractiveStory: true,
    image: { url: HERO_IMAGE, alt: "Classic Senator", objectPosition: "88% 20%" },
  },
  {
    id: "senator-02",
    slug: "linen-senator",
    name: "Linen Senator",
    category: "senator",
    description: "Lightweight linen Senator for warm-weather occasions.",
    price: 98000,
    currency: "NGN",
    image: { url: HERO_IMAGE, alt: "Linen Senator", objectPosition: "80% 25%" },
  },
];

export function getStylesByCategory(category: string) {
  return STYLES.filter((style) => style.category === category);
}

export function getStyleBySlug(slug: string) {
  return STYLES.find((style) => style.slug === slug);
}

export function getFeaturedStyles() {
  return STYLES.filter((style) => style.isFeatured);
}
