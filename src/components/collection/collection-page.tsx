import { notFound, permanentRedirect } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { CatalogueResults } from "@/components/collection/catalogue-results";
import { CollectionHero } from "@/components/collection/collection-hero";
import { CollectionNav } from "@/components/collection/collection-nav";
import { CreateLookCTA } from "@/components/collection/create-look-cta";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { resolveListing } from "@/lib/catalogue/listing";
import { isFiltered, requestedQueryString, type RawParams } from "@/lib/catalogue/query";
import {
  collectionHref,
  findMovedCollection,
  getCollectionBySlug,
  getCollections,
} from "@/lib/data/catalogue";
import { getSiteSettings } from "@/lib/data/site-settings";
import { resolveCollectionSeo } from "@/lib/seo/copy";
import { JsonLd, buildCollectionBreadcrumbs, buildCollectionJsonLd } from "@/lib/seo/jsonld";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Collection page = the products inside one world. Served by two routes with
 * the same address: app/collections/[slug] (static, no parameters) and
 * app/browse/[slug] (on request, with them). See next.config.ts.
 */
export async function CollectionPage({ slug, params = {} }: { slug: string; params?: RawParams }) {
  const collection = await getCollectionBySlug(slug);
  if (!collection) {
    // A renamed collection keeps working at its old address (308); anything else is a real 404.
    const moved = await findMovedCollection(slug);
    if (moved) {
      const queryString = requestedQueryString(params);
      permanentRedirect(`${collectionHref(moved)}${queryString && `?${queryString}`}`);
    }
    notFound();
  }

  const path = collectionHref(collection);
  const [collections, listing, { whatsappNumber, locationLine }] = await Promise.all([
    getCollections(),
    resolveListing(path, params, collection.id),
    getSiteSettings(),
  ]);
  const { query, items } = listing;
  // The collection's size, whatever is filtered.
  const pieces = listing.facets.total;
  const seo = resolveCollectionSeo(collection, locationLine, pieces);
  const enquiry = `Hello KEDEJ FITS, I'm interested in your ${collection.name} collection. I'd like to talk about a piece made for me.`;

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <main className="flex flex-1 flex-col">
        {!isFiltered(query) && (
          <JsonLd data={buildCollectionJsonLd(collection, items, seo.description, query.page)} />
        )}
        <Navigation overPhoto />

        <CollectionHero
          above={
            <Breadcrumbs
              trail={buildCollectionBreadcrumbs(collection)}
              tone="on-photo"
              className="mb-8"
            />
          }
          eyebrow={`THE ${collection.name.toUpperCase()} COLLECTION`}
          title={collection.headline ?? collection.name}
          intro={collection.description}
          image={collection.heroImage}
          backdrop={collection.backdrop}
          monogram={collection.name.charAt(0)}
          below={
            pieces > 0 && (
              <p className="mt-8 text-[11px] tracking-[0.34em] text-ivory/60 tabular-nums lg:hidden">
                {pad(pieces)} {pieces === 1 ? "PIECE" : "PIECES"}
              </p>
            )
          }
          aside={
            pieces > 0 && (
              <div className="text-right">
                <p className="font-display text-5xl leading-none tabular-nums">
                  {pad(pieces)}
                </p>
                <p className="mt-2 text-[11px] tracking-[0.34em] text-ivory/70">
                  {pieces === 1 ? "PIECE" : "PIECES"}
                </p>
                <span aria-hidden className="mt-6 ml-auto block h-px w-10 bg-ivory/40" />
                <p className="mt-6 ml-auto max-w-[20ch] text-[11px] leading-[1.9] tracking-[0.3em] text-ivory/55">
                  MADE TO ORDER, CUT TO YOUR MEASURE
                </p>
              </div>
            )
          }
        />

        <CollectionNav collections={collections} active={collection.slug} />

        <div className="mx-auto w-full max-w-[1600px] px-6 py-12 sm:px-10 md:py-16 xl:px-16">
          {pieces > 0 ? (
            <CatalogueResults
              path={path}
              listing={listing}
              heading={`${collection.name} pieces`}
              whatsappNumber={whatsappNumber}
            />
          ) : (
            <div className="mx-auto max-w-xl py-16 text-center md:py-24">
              <p className="text-[11px] tracking-[0.34em] text-ink/60">IN THE ATELIER</p>
              <h2 className="mt-5 font-display text-4xl leading-tight md:text-5xl">
                New {collection.name} pieces are being finished.
              </h2>
              <p className="mx-auto mt-5 max-w-[40ch] font-display text-[1.15rem] leading-snug text-ink/65">
                Every piece is made to order — tell us what you have in mind and
                we&rsquo;ll make it for you.
              </p>
              <a
                href={buildWhatsAppUrl(enquiry, whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-9 inline-flex min-h-12 items-center justify-center gap-3 bg-ink px-7 text-[11px] tracking-[0.24em] text-ivory transition-colors duration-300 hover:bg-brown focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <WhatsAppGlyph className="size-4 text-[#25D366]" />
                DESCRIBE IT ON WHATSAPP
              </a>
            </div>
          )}
        </div>

        <CreateLookCTA
          noun={collection.singular ? `Perfect ${collection.singular}` : "Next Look"}
          message={enquiry}
        />
      </main>
      <Footer />
    </div>
  );
}
