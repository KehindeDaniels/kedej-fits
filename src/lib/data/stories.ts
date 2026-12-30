import "server-only";

import { TAG } from "@/lib/catalogue/cache-tags";
import { getCollections, getProductCardsByIds } from "@/lib/data/catalogue";
import { DataUnavailableError, createPublicReadClient, hasDatabase } from "@/lib/supabase/cached";
import { publicStoryMediaUrl } from "@/lib/supabase/env";
import type { ClientStory, ClientStoryWithProduct, StoryMedia } from "@/types/story";

/*
 * SAMPLE CONTENT — these are not real clients. The names, quotes and
 * photography are placeholders so the section can be designed without a
 * database. They only ever render in local development when Supabase isn't
 * configured, and never in a production build.
 */
const SAMPLE_STORIES: ClientStory[] = [
  {
    id: "story-sample-01",
    name: "Adebayo O.",
    location: "Lagos",
    quote: "From the first fitting, they understood exactly what I wanted.",
    story:
      "I came in with a photo of my father's wedding Agbada and a vague idea. They took the shape of it and made it mine — the embroidery, the weight of the cloth, the way it falls when you sit. Guests kept asking who made it.",
    productId: "prd-brocade-agbada",
    occasion: "Wedding",
    media: [
      {
        url: "/images/hero/model-agbada-sitting.png",
        alt: "Adebayo seated in a brown embroidered Agbada and fila",
        type: "image",
        sortOrder: 0,
        position: "50% 0%",
      },
      {
        url: "/images/collections/native/garment.webp",
        alt: "The Brocade Agbada on a tailor's form, embroidered bib and flowing sleeves",
        type: "image",
        sortOrder: 1,
        cutout: true,
      },
    ],
    status: "approved",
    createdAt: "2026-09-28",
  },
  {
    id: "story-sample-02",
    name: "David A.",
    location: "Abuja",
    quote: "Sharp enough for the boardroom, easy enough for the evening after.",
    story:
      "I wanted one suit that could carry a full day. The cut is precise without being stiff, and the shoulder sits exactly where it should. It's the first suit I've owned that I don't think about once it's on.",
    productId: "prd-midnight-two-piece",
    occasion: "Work",
    media: [
      {
        url: "/images/hero/model-suit-standing.png",
        alt: "David in a dark two-piece suit with a silk pocket square",
        type: "image",
        sortOrder: 0,
        position: "50% 4%",
      },
      {
        url: "/images/collections/suits/garment.webp",
        alt: "Pinstripe suiting on a tailor's form",
        type: "image",
        sortOrder: 1,
        cutout: true,
      },
    ],
    status: "approved",
    createdAt: "2026-09-24",
  },
  {
    id: "story-sample-03",
    name: "Tunde K.",
    location: "London",
    quote: "The embroidery is so fine you only notice it up close.",
    story:
      "I ordered from London over WhatsApp and was nervous about the fit. They walked me through every measurement on a call. When it arrived it fitted like I'd stood in the shop for it.",
    productId: "prd-classic-senator",
    occasion: "Family celebration",
    media: [
      {
        url: "/images/hero/model-senator-standing.png",
        alt: "Tunde in an ivory Senator with fine embroidery at the placket",
        type: "image",
        sortOrder: 0,
        position: "50% 4%",
      },
      {
        url: "/images/collections/senator/garment.webp",
        alt: "The ivory Senator on a tailor's form",
        type: "image",
        sortOrder: 1,
        cutout: true,
      },
    ],
    status: "approved",
    createdAt: "2026-09-20",
  },
  {
    id: "story-sample-04",
    name: "Chinedu E.",
    location: "Port Harcourt",
    quote: "Three pieces, one fitting, no compromises.",
    story:
      "I needed a three-piece for a launch and only had two weeks. They kept me updated at every stage — fabric, first cut, final fitting — and it was ready with days to spare.",
    productId: "prd-charcoal-three-piece",
    occasion: "Launch event",
    media: [
      {
        url: "/images/hero/hero-scene.png",
        alt: "Chinedu in a tailored dark suit",
        type: "image",
        sortOrder: 0,
        position: "62% 18%",
      },
    ],
    status: "pending",
    createdAt: "2026-09-30",
  },
];

/** Public stories only — pending and rejected submissions never render. */
export async function getApprovedStories({
  limit = 60,
}: { limit?: number } = {}): Promise<ClientStoryWithProduct[]> {
  if (hasDatabase()) {
    return getApprovedStoriesFromSupabase(limit);
  }
  if (process.env.NODE_ENV === "production") return [];
  return withProducts(SAMPLE_STORIES.filter((s) => s.status === "approved").slice(0, limit));
}

/** The pieces worn, read together rather than one query per story. */
async function withProducts(stories: ClientStory[]): Promise<ClientStoryWithProduct[]> {
  const [products, collections] = await Promise.all([
    getProductCardsByIds(stories.flatMap((s) => s.productId ?? [])),
    getCollections(),
  ]);
  const byId = new Map(products.map((p) => [p.id, p]));
  const backdrops = new Map(collections.map((c) => [c.slug, c.backdrop]));
  return [...stories]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((story) => {
      // A hidden or deleted piece has no page to link to.
      const product = story.productId ? byId.get(story.productId) : undefined;
      return {
        ...story,
        media: [...story.media].sort((a, b) => a.sortOrder - b.sortOrder),
        product,
        backdrop: product && backdrops.get(product.collection.slug),
      };
    });
}

/** First sentence of their own words, when no excerpt has been chosen. */
function defaultQuote(story: string) {
  const sentence = story.match(/^.+?[.!?](\s|$)/)?.[0]?.trim() ?? story;
  return sentence.length > 160 ? `${sentence.slice(0, 157).trimEnd()}…` : sentence;
}

async function getApprovedStoriesFromSupabase(limit: number): Promise<ClientStoryWithProduct[]> {
  const { data, error } = await createPublicReadClient([TAG.stories])
    .from("client_stories")
    .select(
      "id, name, location, instagram, story, quote, product_id, occasion, submitted_at, client_story_media (path, type, width, height, sort_order, is_cover, hidden, bucket)",
    )
    .eq("status", "approved")
    .order("submitted_at", { ascending: false })
    .limit(limit);

  if (error) throw new DataUnavailableError("Testimonials", error);

  const stories: ClientStory[] = data.flatMap((row) => {
    const media: StoryMedia[] = row.client_story_media
      .filter((m) => !m.hidden && m.bucket === "client-stories")
      .sort(
        (a, b) =>
          Number(a.type === "video") - Number(b.type === "video") ||
          Number(b.is_cover) - Number(a.is_cover) ||
          a.sort_order - b.sort_order,
      )
      .map((m, i) => ({
        url: publicStoryMediaUrl(m.path),
        alt: `${row.name}, photographed by the client`,
        type: m.type === "video" ? "video" : "image",
        sortOrder: i,
      }));
    if (media.length === 0) return [];
    return [
      {
        id: row.id,
        name: row.name,
        location: row.location ?? undefined,
        instagram: row.instagram ?? undefined,
        quote: row.quote || defaultQuote(row.story),
        story: row.story,
        productId: row.product_id ?? undefined,
        occasion: row.occasion ?? undefined,
        media,
        status: "approved",
        createdAt: row.submitted_at ?? "",
      },
    ];
  });

  return withProducts(stories);
}
