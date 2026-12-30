import { getProductBySlug, heroMedia } from "@/lib/data/catalogue";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/seo/og-image";

type Props = { params: Promise<{ slug: string; product: string }> };

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

// Next also calls this once at build time, without a slug.
export async function generateImageMetadata({ params }: { params?: { product?: string } }) {
  const product = params?.product ? await getProductBySlug(params.product) : undefined;
  return [
    {
      id: "share",
      alt: `${product?.name ?? "Piece"} — KAYDEJ FITS`,
      size: OG_SIZE,
      contentType: OG_CONTENT_TYPE,
    },
  ];
}

export default async function Image({ params }: Props) {
  const { product: slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.available) return new Response(null, { status: 404 });

  const lead = heroMedia(product);
  return renderOgImage({
    eyebrow: product.collection.name,
    title: product.name,
    imageUrl: lead?.url,
    cutout: lead?.cutout,
  });
}
