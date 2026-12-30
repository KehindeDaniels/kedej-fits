import type { Metadata } from "next";
import { CollectionPage } from "@/components/collection/collection-page";
import type { RawParams } from "@/lib/catalogue/query";
import { collectionPageMetadata } from "@/lib/seo/metadata";

/*
 * Rendered per request, because the address can carry a search, filters or a
 * page number; an unfiltered page is built entirely from cached data. (Serving
 * the plain address as a separate static page doesn't work: Next's client
 * router assumes parameters never change which route answers an address.)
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

export default async function CollectionDetailPage({ params, searchParams }: Props) {
  return <CollectionPage slug={(await params).slug} params={await searchParams} />;
}
