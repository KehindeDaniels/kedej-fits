import type { Metadata } from "next";
import { CatalogueResults } from "@/components/collection/catalogue-results";
import { CollectionNav } from "@/components/collection/collection-nav";
import { Footer } from "@/components/layout/footer";
import { Navigation } from "@/components/layout/navigation";
import { resolveListing } from "@/lib/catalogue/listing";
import type { RawParams } from "@/lib/catalogue/query";
import { getCollections } from "@/lib/data/catalogue";
import { getSiteSettings } from "@/lib/data/site-settings";
import { searchMetadata } from "@/lib/seo/metadata";

const PATH = "/search";

export const metadata: Metadata = searchMetadata(PATH);

/** Every published piece, across collections. Out of search results: the collection pages are the ones to rank. */
export default async function SearchPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const listing = await resolveListing(PATH, await searchParams);
  const [collections, { whatsappNumber }] = await Promise.all([getCollections(), getSiteSettings()]);

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <main className="flex flex-1 flex-col">
        <div className="relative bg-ink">
          <Navigation />
          <div className="mx-auto w-full max-w-[1600px] px-6 pt-32 pb-16 text-ivory sm:px-10 sm:pt-40 sm:pb-20 xl:px-16">
            <h1 className="max-w-xl font-display text-5xl leading-tight sm:text-6xl">
              Find Your Piece.
            </h1>
          </div>
        </div>
        <CollectionNav collections={collections} />
        <div className="mx-auto w-full max-w-[1600px] px-6 py-12 sm:px-10 md:py-16 xl:px-16">
          <CatalogueResults
            path={PATH}
            listing={listing}
            heading="All pieces"
            whatsappNumber={whatsappNumber}
            showCollection
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
