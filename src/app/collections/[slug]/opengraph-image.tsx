import { getCollectionBySlug, getCollectionLeadImage } from "@/lib/data/catalogue";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/seo/og-image";

type Props = { params: Promise<{ slug: string }> };

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

// Next also calls this once at build time, without a slug.
export async function generateImageMetadata({ params }: { params?: { slug?: string } }) {
  const collection = params?.slug ? await getCollectionBySlug(params.slug) : undefined;
  return [
    {
      id: "share",
      alt: `${collection?.name ?? "Collection"} — KAYDEJ FITS`,
      size: OG_SIZE,
      contentType: OG_CONTENT_TYPE,
    },
  ];
}

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return new Response(null, { status: 404 });

  // The collection's own hero, else the lead photo of its first piece.
  const lead = collection.heroImage ?? (await getCollectionLeadImage(collection.id));
  return renderOgImage({
    eyebrow: "The collection",
    title: collection.name,
    imageUrl: lead?.url,
    cutout: lead?.cutout,
  });
}
