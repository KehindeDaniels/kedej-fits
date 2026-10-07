import { notFound, permanentRedirect } from "next/navigation";
import { getProductBySlug, productHref } from "@/lib/data/catalogue";

/** Old product address — kept so earlier links and shares still land. */
export default async function LegacyStylePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  permanentRedirect(productHref(product));
}
