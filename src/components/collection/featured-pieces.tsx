"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CataloguePlate, STUDIO_SURFACE } from "@/components/collection/catalogue-plate";
import { SaveButton } from "@/components/collection/save-button";
import { TierMark } from "@/components/pricing/tier-mark";
import { RailArrows, RailProgress } from "@/components/ui/rail-controls";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { useRail } from "@/hooks/use-rail";
import {
  formatProductPrice,
  sewingOnlyLine,
  heroMedia,
  productHref,
} from "@/lib/data/catalogue-utils";
import { ProductWhatsAppLink } from "@/components/whatsapp/product-whatsapp-link";
import type { ProductWithCollection } from "@/types/catalogue";

const ITEM =
  "w-[72%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2.3)] md:w-[calc((100%-2.5rem)/3.2)] lg:w-[calc((100%-1.25rem)/2.25)] xl:w-[calc((100%-2.5rem)/3)]";

const CARD_SIZES =
  "(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 768px) 30vw, (min-width: 640px) 43vw, 72vw";


export function FeaturedPieces({ products }: { products: ProductWithCollection[] }) {
  const { ref: railRef, step, state: rail } = useRail<HTMLUListElement>();

  if (products.length === 0) return null;

  const viewAll = (
    <Link
      href="/collections"
      className="group hit-area inline-flex items-center gap-4 text-[11px] tracking-[0.3em] text-ivory transition-opacity hover:opacity-70"
    >
      VIEW ALL PIECES
      <ArrowRight
        className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
        strokeWidth={1.25}
      />
    </Link>
  );

  return (
    <section
      id="featured"
      aria-labelledby="featured-heading"
      className="bg-[#0c0a08] py-24 text-ivory md:py-28 xl:py-32"
    >
      <div className="mx-auto max-w-[1600px] lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start xl:grid-cols-[minmax(0,30rem)_minmax(0,1fr)]">
        <div className="px-6 sm:px-10 lg:pt-20 lg:pr-0 xl:pt-24 xl:pl-16">
          <p data-reveal="fade" className="text-[11px] tracking-[0.34em] text-ivory/60">
            FEATURED PIECES
          </p>
          <h2
            id="featured-heading"
            data-reveal="heading"
            className="mt-5 font-display text-[clamp(2.75rem,11vw,3.75rem)] leading-[0.95] tracking-[-0.01em] md:text-[clamp(3.75rem,5.6vw,5.5rem)]"
          >
            Handpicked
            <br />
            for You.
          </h2>
          <p data-reveal="words" className="mt-6 max-w-[30ch] font-display text-[1.1rem] leading-snug text-ivory/70 md:text-[1.3rem]">
            A curation of standout pieces from our latest collections. Every
            one can be made to your measure.
          </p>
          <div data-reveal="fade" className="mt-9 hidden lg:block">{viewAll}</div>
        </div>

        <div className="mt-12 min-w-0 lg:mt-0">
          <div className="hidden justify-end px-10 pb-8 md:flex xl:pr-16">
            <RailArrows
              tone="dark"
              controls="featured-rail"
              label="pieces"
              canPrev={rail.canPrev}
              canNext={rail.canNext}
              onStep={step}
              className={rail.overflow ? "" : "invisible"}
            />
          </div>

          <ul
            ref={railRef}
            id="featured-rail"
            aria-label="Featured pieces"
            className="relative flex snap-x snap-mandatory scroll-px-6 gap-5 overflow-x-auto overscroll-x-contain px-6 pb-2 [scrollbar-width:none] sm:scroll-px-10 sm:px-10 lg:scroll-pl-12 lg:pl-12 xl:scroll-pr-16 xl:pr-16 [&::-webkit-scrollbar]:hidden"
          >
            {products.map((product) => (
              <li key={product.id} data-rail-item data-reveal="card" className={ITEM}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-8 px-6 sm:px-10 lg:hidden">
            <RailProgress
              tone="dark"
              progress={rail.progress}
              visible={rail.visible}
              className={rail.overflow ? "md:hidden" : "invisible"}
            />
            {viewAll}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product }: { product: ProductWithCollection }) {
  const href = productHref(product);
  const media = heroMedia(product);
  const cta = product.price ? "ORDER ON WHATSAPP" : "ENQUIRE ON WHATSAPP";

  return (
    <article className="group flex h-full flex-col">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className="block"
      >
        <CataloguePlate
          image={media}
          fallbackName={product.name}
          sizes={CARD_SIZES}
          surface={STUDIO_SURFACE}
          className="aspect-square"
        />
      </Link>

      <div className="mt-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] tracking-[0.3em] text-ivory/60">
            {product.collection.name.toUpperCase()}
          </p>
          <h3 className="mt-2 font-display text-[1.35rem] leading-tight">
            <Link
              href={href}
              className="hit-area transition-opacity hover:opacity-75 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ivory"
            >
              {product.name}
            </Link>
          </h3>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ivory/65 tabular-nums">
            {formatProductPrice(product)}
            <TierMark tiers={product.pricing?.tiers ?? []} tone="dark" />
          </p>
          {sewingOnlyLine(product) && (
            <p className="mt-1 text-[12px] text-ivory/55 tabular-nums">{sewingOnlyLine(product)}</p>
          )}
        </div>
        <SaveButton productId={product.id} name={product.name} />
      </div>

      {product.whatsappEnabled && (
        <ProductWhatsAppLink
          product={product}
          className="mt-5 flex min-h-12 items-center justify-center gap-2.5 border border-ivory/30 px-3 text-[11px] tracking-[0.2em] whitespace-nowrap transition-colors duration-300 hover:border-ivory hover:bg-ivory hover:text-ink focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ivory"
        >
          {cta}
          <WhatsAppGlyph className="size-4 text-[#25D366]" />
        </ProductWhatsAppLink>
      )}
    </article>
  );
}
