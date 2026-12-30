import type { Metadata } from "next";
import { CollectionPage } from "@/components/collection/collection-page";
import type { RawParams } from "@/lib/catalogue/query";
import { collectionPageMetadata } from "@/lib/seo/metadata";

/*
 * /collections/<slug> with parameters. Internal: next.config.ts rewrites to it,
 * and redirects anyone who asks for /browse directly.
 *
 * No loading.tsx here: it would start the response before the page knows whether
 * it is a redirect or a 404, and both would then be sent as 200.
 */
interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawParams>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  return collectionPageMetadata((await params).slug, await searchParams);
}

export default async function BrowsePage({ params, searchParams }: Props) {
  return <CollectionPage slug={(await params).slug} params={await searchParams} />;
}
