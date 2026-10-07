import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { CreateLookCTA } from "@/components/collection/create-look-cta";
import { ProductCard } from "@/components/collection/product-card";
import { SaveButton } from "@/components/collection/save-button";
import { ProductConfigurator } from "@/components/product/product-configurator";
import { ProductGallery } from "@/components/product/product-gallery";
import {
  formatPrice,
  getProductBySlug,
  getProducts,
  getProductsByCollection,
  heroMedia,
  productHref,
} from "@/lib/data/catalogue";

type Params = Promise<{ slug: string; product: string }>;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.collection.slug, product: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { product: slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const image = heroMedia(product);
  return {
    title: `${product.name} — ${product.collection.name} — KEDEJ FITS`,
    description: product.description,
    openGraph: image ? { images: [{ url: image.url, alt: image.alt }] } : undefined,
  };
}

/** Product page = one garment, and the conversation that sells it. */
export default async function ProductPage({ params }: { params: Params }) {
  const { slug, product: productSlug } = await params;
  const product = await getProductBySlug(productSlug);
  if (!product || !product.available) notFound();
  // A piece moved to another collection keeps working at its old address.
  if (product.collection.slug !== slug) permanentRedirect(productHref(product));

  const related = (await getProductsByCollection(product.collection))
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <Navigation />

      <div className="mx-auto w-full max-w-[1600px] px-0 pt-24 sm:pt-28 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14 lg:px-10 lg:pt-36 xl:gap-20 xl:px-16">
        <ProductGallery media={product.media} name={product.name} />

        <div className="px-6 pt-10 pb-16 sm:px-10 lg:sticky lg:top-10 lg:self-start lg:px-0 lg:pt-0">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-[12px] text-ink/55">
              <li>
                <Link href="/collections" className="transition-colors hover:text-ink">
                  Collections
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link
                  href={`/collections/${product.collection.slug}`}
                  className="transition-colors hover:text-ink"
                >
                  {product.collection.name}
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ink">
                {product.name}
              </li>
            </ol>
          </nav>

          <div className="mt-8 flex items-start justify-between gap-6">
            <div>
              <p className="text-[10px] tracking-[0.34em] text-ink/55">
                {product.collection.name.toUpperCase()}
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.5rem,5vw,3.75rem)] leading-[0.98] tracking-[-0.01em]">
                {product.name}
              </h1>
            </div>
            <SaveButton
              productId={product.id}
              name={product.name}
              tone="overlay"
              className="mt-1 border border-ink/15"
            />
          </div>

          <p className="mt-5 text-lg tabular-nums">{formatPrice(product.price)}</p>
          {product.description && (
            <p className="mt-6 max-w-[48ch] font-display text-[1.15rem] leading-relaxed text-ink/75">
              {product.description}
            </p>
          )}

          <div className="mt-10 border-t border-ink/10 pt-10">
            <ProductConfigurator product={product} />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section
          aria-labelledby="related-heading"
          className="mx-auto w-full max-w-[1600px] border-t border-ink/10 px-6 py-20 sm:px-10 md:py-24 xl:px-16"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2
              id="related-heading"
              className="font-display text-[clamp(2rem,4vw,3rem)] leading-none"
            >
              More from {product.collection.name}
            </h2>
            <Link
              href={`/collections/${product.collection.slug}`}
              className="text-[10px] tracking-[0.3em] transition-opacity hover:opacity-70"
            >
              VIEW THE COLLECTION →
            </Link>
          </div>
          <ul className="mt-12 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <li key={p.id}>
                <ProductCard
                  product={p}
                  sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 100vw"
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <CreateLookCTA
        noun={product.collection.singular ? `Perfect ${product.collection.singular}` : "Next Look"}
        message={`Hello KEDEJ FITS, I'm interested in something like the ${product.name}. Could we talk about a bespoke piece?`}
      />
      <Footer />
    </div>
  );
}
