import type { Metadata } from "next";
import { CollectionPage } from "@/components/collection/collection-page";
import { getCollections } from "@/lib/data/catalogue";
import { collectionPageMetadata } from "@/lib/seo/metadata";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const collections = await getCollections();
  return collections.map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return collectionPageMetadata((await params).slug);
}

/**
 * A collection's own address: prerendered. The same address with search, filter
 * or page parameters is rewritten to app/browse/[slug] (next.config.ts), so
 * reading them never makes this page dynamic.
 */
export default async function CollectionDetailPage({ params }: { params: Params }) {
  return <CollectionPage slug={(await params).slug} />;
}
