"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CollectionCard } from "@/components/collection/collection-card";
import { RailArrows, RailProgress } from "@/components/ui/rail-controls";
import { useRail } from "@/hooks/use-rail";
import type { Collection } from "@/types/catalogue";

const pad = (n: number) => String(n).padStart(2, "0");

const INTRO =
  "From classic native wear to contemporary suits — a growing range of collections, crafted for every occasion.";

/*
 * Card widths are fractions of the rail, with a deliberate partial card at
 * the edge below xl so the rail always signals "there's more".
 */
const ITEM =
  "w-[78%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2.3)] md:w-[calc((100%-3rem)/3.3)] lg:w-[calc((100%-4.5rem)/4.3)] xl:w-[calc((100%-6rem)/5)]";

const CARD_SIZES =
  "(min-width: 1280px) 20vw, (min-width: 1024px) 23vw, (min-width: 768px) 30vw, (min-width: 640px) 43vw, 78vw";

export function FeaturedCollections({
  collections,
  totalCount,
}: {
  collections: Collection[];
  /** Every collection in the catalogue, featured or not. */
  totalCount: number;
}) {
  const { ref: railRef, step, state: rail } = useRail<HTMLUListElement>();

  const viewAll = (
    <Link
      href="/collections"
      className="group hit-area inline-flex items-center gap-4 text-[11px] tracking-[0.3em] text-ink transition-opacity hover:opacity-70"
    >
      VIEW ALL COLLECTIONS
      <ArrowRight
        className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
        strokeWidth={1.25}
      />
    </Link>
  );

  return (
    <section
      id="collections"
      aria-labelledby="collections-heading"
      className="bg-ivory py-24 text-ink md:py-28 xl:py-32"
    >
      <div className="mx-auto max-w-[1600px] px-6 sm:px-10 xl:px-16">
        <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-6">
          <div className="lg:col-span-6">
            <p data-reveal="fade" className="text-[11px] tracking-[0.34em] text-ink/60">
              OUR COLLECTIONS
            </p>
            <h2
              id="collections-heading"
              data-reveal="heading"
              className="mt-5 font-display text-[clamp(2.75rem,11vw,3.75rem)] leading-[0.95] tracking-[-0.01em] md:text-[clamp(3.75rem,6.4vw,6rem)]"
            >
              Distinct Styles.
              <br />
              One Standard.
            </h2>
          </div>

          <div className="mt-6 flex items-start justify-between gap-10 lg:col-span-6 lg:mt-12">
            <div>
              <p data-reveal="words" className="max-w-[34ch] font-display text-[1.1rem] leading-snug text-ink/70 md:text-[1.3rem]">
                {INTRO}
              </p>
              <div data-reveal="fade" className="mt-7 hidden md:block">{viewAll}</div>
            </div>
            <RailArrows
              tone="light"
              controls="collections-rail"
              label="collections"
              canPrev={rail.canPrev}
              canNext={rail.canNext}
              onStep={step}
              className={`hidden md:flex ${rail.overflow ? "" : "md:invisible"}`}
            />
          </div>
        </div>
      </div>

      {/* Rail spans the full width so cards slide out past the gutter; the
          padding keeps the first card aligned with the heading. */}
      <div className="mx-auto mt-12 max-w-[1600px] md:mt-16">
        <ul
          ref={railRef}
          id="collections-rail"
          aria-label="Featured collections"
          className="relative flex snap-x snap-mandatory scroll-px-6 gap-6 overflow-x-auto overscroll-x-contain px-6 pb-2 [scrollbar-width:none] sm:scroll-px-10 sm:px-10 xl:scroll-px-16 xl:px-16 [&::-webkit-scrollbar]:hidden"
        >
          {collections.map((collection) => (
            <li key={collection.id} data-rail-item data-reveal="card" className={ITEM}>
              <CollectionCard collection={collection} sizes={CARD_SIZES} />
            </li>
          ))}

          {totalCount > collections.length && (
            <li data-rail-item data-reveal="card" className={ITEM}>
              <Link
                href="/collections"
                className="group flex aspect-[4/5] flex-col justify-between border border-ink/15 p-6 transition-colors duration-300 hover:border-ink/40 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink md:p-7"
              >
                <span className="text-[11px] tracking-[0.3em] text-ink/60 tabular-nums">
                  {pad(totalCount)} COLLECTIONS
                </span>
                <span>
                  <span className="block font-display text-[2rem] leading-[1.02] md:text-[2.25rem]">
                    See every
                    <br />
                    collection.
                  </span>
                  <span className="mt-6 inline-flex size-12 items-center justify-center rounded-full border border-ink/30 transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-ivory">
                    <ArrowRight className="size-4.5" strokeWidth={1.25} />
                  </span>
                </span>
              </Link>
            </li>
          )}
        </ul>
      </div>

      {/* Touch: progress hairline in place of arrows, CTA after the content. */}
      <div className="mt-8 flex flex-col gap-8 px-6 sm:px-10 md:hidden">
        <RailProgress
          tone="light"
          progress={rail.progress}
          visible={rail.visible}
          className={rail.overflow ? "" : "invisible"}
        />
        {viewAll}
      </div>
    </section>
  );
}
