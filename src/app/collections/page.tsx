import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { CollectionHero } from "@/components/collection/collection-hero";
import { CollectionNav } from "@/components/collection/collection-nav";
import { CollectionTile } from "@/components/collection/collection-tile";
import { CreateLookCTA } from "@/components/collection/create-look-cta";
import { collectionHref, getCollections } from "@/lib/data/catalogue";
import { getSiteSettings } from "@/lib/data/site-settings";
import { pageCopy } from "@/lib/seo/copy";
import { JsonLd, buildCollectionsIndexJsonLd } from "@/lib/seo/jsonld";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("collections");

const TILE_SIZES = "(min-width: 640px) 50vw, 100vw";

/** Collections page = the worlds. Each tile opens its own collection page. */
export default async function CollectionsPage() {
  const [collections, { locationLine }] = await Promise.all([getCollections(), getSiteSettings()]);
  const { description } = pageCopy("collections", {
    collectionNames: collections.map((c) => c.name),
    locationLine,
  });
  // An odd count leaves the last tile alone on its row — let it run full width.
  const lastIsAlone = collections.length % 2 === 1;

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <main className="flex flex-1 flex-col">
        <JsonLd data={buildCollectionsIndexJsonLd(collections, description)} />
        <Navigation overPhoto />

        <CollectionHero
          eyebrow="OUR COLLECTIONS"
          title={
            <>
              Distinct Styles.
              <br />
              One Standard.
            </>
          }
          intro="Explore a refined range of collections, each crafted with heritage, precision and modern expression."
          image={{
            url: "/images/hero/model-suit-standing.png",
            alt: "A man in a dark tailored suit with a silk pocket square",
            position: "50% 4%",
          }}
          backdrop="/images/collections/suits/backdrop.webp"
          below={
            <p className="mt-8 text-[11px] tracking-[0.34em] text-ivory/60">
              CRAFTED FOR EVERY OCCASION
            </p>
          }
        />

        <CollectionNav collections={collections} active="all" />

        <ul className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-3 px-3 py-3 sm:grid-cols-2 sm:gap-4 sm:p-4 md:gap-5 md:p-5">
          {collections.map((collection, i) => (
            <li
              key={collection.id}
              data-reveal="card"
              className={lastIsAlone && i === collections.length - 1 ? "sm:col-span-2" : ""}
            >
              <CollectionTile
                href={collectionHref(collection)}
                name={collection.name}
                tagline={collection.tagline}
                image={collection.heroImage}
                backdrop={collection.backdrop}
                wide={lastIsAlone && i === collections.length - 1}
                sizes={TILE_SIZES}
              />
            </li>
          ))}
          <li data-reveal="card" className="sm:col-span-2">
            <CollectionTile
              href="/bespoke"
              name="Bespoke"
              tagline="Made uniquely for you — from first measure to final fitting."
              image={{
                url: "/images/collections/suits/fabric.webp",
                alt: "Charcoal worsted wool with a fine copper pinstripe, falling in soft folds",
                position: "50% 70%",
              }}
              wide
              sizes="100vw"
            />
          </li>
        </ul>

        <CreateLookCTA />
      </main>
      <Footer />
    </div>
  );
}
