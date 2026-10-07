import { notFound, permanentRedirect } from "next/navigation";
import { findMovedProduct, getProductBySlug, productHref } from "@/lib/data/catalogue";
import { noIndexMetadata } from "@/lib/seo/metadata";

export const generateMetadata = noIndexMetadata;

/** Old product address — kept so earlier links and shares still land. */
export default async function LegacyStylePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = (await getProductBySlug(slug)) ?? (await findMovedProduct(slug));
  if (!product) notFound();
  permanentRedirect(productHref(product));
}
