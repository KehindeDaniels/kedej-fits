"use client";

import { useState } from "react";
import { CataloguePlate, STUDIO_SURFACE } from "@/components/collection/catalogue-plate";
import type { ProductMedia } from "@/types/catalogue";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Phones: a full-width swipe reel with a counter. Desktop: the lead image
 * large, the rest in a two-up grid beneath — an editorial scroll rather than
 * a thumbnail strip.
 */
export function ProductGallery({ media, name }: { media: ProductMedia[]; name: string }) {
  const [slide, setSlide] = useState(0);

  if (media.length === 0) {
    return (
      <CataloguePlate
        fallbackName={name}
        sizes="(min-width: 1024px) 55vw, 100vw"
        surface={STUDIO_SURFACE}
        className="aspect-[4/5]"
      />
    );
  }

  return (
    <>
      {/* Phones */}
      <div className="relative lg:hidden">
        <div
          role="group"
          aria-label={`Photos of ${name}`}
          tabIndex={media.length > 1 ? 0 : undefined}
          onScroll={(e) => {
            const reel = e.currentTarget;
            setSlide(Math.round(reel.scrollLeft / reel.clientWidth));
          }}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {media.map((item, i) => (
            <div key={item.url + i} className="w-full shrink-0 snap-center">
              <CataloguePlate
                image={item}
                fallbackName={name}
                priority={i === 0}
                sizes="100vw"
                surface={STUDIO_SURFACE}
                className="aspect-[4/5]"
              />
            </div>
          ))}
        </div>
        {media.length > 1 && (
          <p className="absolute bottom-4 left-6 text-[11px] tracking-[0.3em] text-ivory tabular-nums [text-shadow:0_1px_8px_rgb(0_0_0/0.4)]">
            {pad(slide + 1)} / {pad(media.length)}
          </p>
        )}
      </div>

      {/* Desktop */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-2">
        {media.map((item, i) => (
          <CataloguePlate
            key={item.url + i}
            image={item}
            fallbackName={name}
            priority={i === 0}
            sizes={i === 0 ? "55vw" : "27vw"}
            surface={STUDIO_SURFACE}
            className={i === 0 ? "col-span-2 aspect-[4/5]" : "aspect-[4/5]"}
          />
        ))}
      </div>
    </>
  );
}
