import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { CollectionHero } from "@/components/collection/collection-hero";
import { CollectionNav } from "@/components/collection/collection-nav";
import { CreateLookCTA } from "@/components/collection/create-look-cta";
import { ProductGrid } from "@/components/collection/product-grid";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import {
  getCollectionBySlug,
  getCollections,
  getProductsByCollection,
} from "@/lib/data/catalogue";
import { getSiteSettings } from "@/lib/data/site-settings";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const pad = (n: number) => String(n).padStart(2, "0");

export async function generateStaticParams() {
  const collections = await getCollections();
  return collections.map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return {};
  return {
    title: `${collection.name} — KEDEJ FITS`,
    description: collection.description,
  };
}

/** Collection page = the products inside one world. */
export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  const [collections, products, { whatsappNumber }] = await Promise.all([
    getCollections(),
    getProductsByCollection(collection),
    getSiteSettings(),
  ]);
  const enquiry = `Hello KEDEJ FITS, I'm interested in your ${collection.name} collection. I'd like to talk about a piece made for me.`;

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <Navigation overPhoto />

      <CollectionHero
        above={
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center gap-2 text-[12px] text-ivory/60">
              <li>
                <Link href="/" className="transition-colors hover:text-ivory">
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href="/collections" className="transition-colors hover:text-ivory">
                  Collections
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ivory">
                {collection.name}
              </li>
            </ol>
          </nav>
        }
        eyebrow={`THE ${collection.name.toUpperCase()} COLLECTION`}
        title={collection.headline ?? collection.name}
        intro={collection.description}
        image={collection.heroImage}
        backdrop={collection.backdrop}
        monogram={collection.name.charAt(0)}
        below={
          products.length > 0 && (
            <p className="mt-8 text-[10px] tracking-[0.34em] text-ivory/60 tabular-nums lg:hidden">
              {pad(products.length)} {products.length === 1 ? "PIECE" : "PIECES"}
            </p>
          )
        }
        aside={
          products.length > 0 && (
            <div className="text-right">
              <p className="font-display text-5xl leading-none tabular-nums">
                {pad(products.length)}
              </p>
              <p className="mt-2 text-[10px] tracking-[0.34em] text-ivory/70">
                {products.length === 1 ? "PIECE" : "PIECES"}
              </p>
              <span aria-hidden className="mt-6 ml-auto block h-px w-10 bg-ivory/40" />
              <p className="mt-6 ml-auto max-w-[20ch] text-[9px] leading-[1.9] tracking-[0.3em] text-ivory/55">
                MADE TO ORDER, CUT TO YOUR MEASURE
              </p>
            </div>
          )
        }
      />

      <CollectionNav collections={collections} active={collection.slug} />

      <div className="mx-auto w-full max-w-[1600px] px-6 py-12 sm:px-10 md:py-16 xl:px-16">
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <div className="mx-auto max-w-xl py-16 text-center md:py-24">
            <p className="text-[10px] tracking-[0.34em] text-ink/55">IN THE ATELIER</p>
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
              className="mt-9 inline-flex min-h-12 items-center justify-center gap-3 bg-ink px-7 text-[10px] tracking-[0.24em] text-ivory transition-colors duration-300 hover:bg-brown focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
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
      <Footer />
    </div>
  );
}
