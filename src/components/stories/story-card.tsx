"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CataloguePlate } from "@/components/collection/catalogue-plate";
import { StoryWhatsAppLink } from "@/components/stories/story-whatsapp-link";
import { formatPrice, productHref } from "@/lib/data/catalogue-utils";
import type { ClientStoryWithProduct } from "@/types/story";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A client wearing the piece. The photograph opens the full story; on
 * pointer devices a "Shop this look" strip rises over the image so the
 * look can be bought without leaving the section.
 */
export function StoryCard({
  story,
  sizes,
  onOpen,
}: {
  story: ClientStoryWithProduct;
  sizes: string;
  onOpen: () => void;
}) {
  const cover = story.media[0];
  const photoCount = story.media.filter((m) => m.type === "image").length;
  const { product } = story;

  return (
    <article className="group/card">
      <div data-reveal="unveil" className="relative">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`View ${story.name}'s testimonial`}
          className="group block w-full cursor-zoom-in focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          <CataloguePlate
            image={cover}
            backdrop={product?.collection.backdrop}
            fallbackName={story.name}
            sizes={sizes}
            className="aspect-[4/5]"
          />
          {story.media.length > 1 && (
            <span className="absolute top-4 left-4 bg-ink/70 px-2 py-1 text-[11px] tracking-[0.3em] text-ivory tabular-nums">
              {photoCount > 1 ? `${pad(photoCount)} PHOTOS` : "1 PHOTO"}
              {photoCount < story.media.length && " + VIDEO"}
            </span>
          )}
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden translate-y-2 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-5 pt-16 pb-5 text-ivory opacity-0 transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within/card:pointer-events-auto group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 [@media(hover:hover)]:block [@media(hover:hover)]:group-hover/card:pointer-events-auto [@media(hover:hover)]:group-hover/card:translate-y-0 [@media(hover:hover)]:group-hover/card:opacity-100">
          <p className="text-[11px] tracking-[0.3em] text-ivory/60">
            {product ? "SHOP THIS LOOK" : "LOVE THIS LOOK?"}
          </p>
          <p className="mt-2 flex items-baseline justify-between gap-4">
            <span className="font-display text-lg leading-tight">
              {product ? product.name : "We can make it for you."}
            </span>
            {product && (
              <span className="text-xs text-ivory/75 tabular-nums">
                {formatPrice(product.price)}
              </span>
            )}
          </p>
          <div className="mt-4 flex gap-6 text-[11px] tracking-[0.26em]">
            {product && (
              <Link
                href={productHref(product)}
                className="hit-area inline-flex items-center gap-2 transition-opacity hover:opacity-70"
              >
                VIEW
                <ArrowRight className="size-3" strokeWidth={1.25} />
              </Link>
            )}
            <StoryWhatsAppLink
              story={story}
              className="hit-area inline-flex items-center gap-2 transition-opacity hover:opacity-70"
            >
              ASK ABOUT THIS LOOK
              <ArrowRight className="size-3" strokeWidth={1.25} />
            </StoryWhatsAppLink>
          </div>
        </div>
      </div>

      <p className="mt-6 text-[11px] tracking-[0.3em] text-ink/60">
        {story.name.toUpperCase()}
        {story.location && <> &middot; {story.location.toUpperCase()}</>}
      </p>
      {story.quote && (
        <blockquote className="mt-3 max-w-[30ch] font-display text-[1.35rem] leading-snug md:text-[1.5rem]">
          &ldquo;{story.quote}&rdquo;
        </blockquote>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button
          type="button"
          onClick={onOpen}
          className="group/link hit-area inline-flex items-center gap-3 text-[11px] tracking-[0.3em] focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          VIEW STORY
          <ArrowRight
            className="size-3.5 transition-transform duration-300 group-hover/link:translate-x-1"
            strokeWidth={1.25}
          />
        </button>
        {product && (
          <Link
            href={productHref(product)}
            className="hit-area font-display text-[0.95rem] text-ink/60 italic transition-colors hover:text-ink"
          >
            Wearing the {product.name}
          </Link>
        )}
      </div>
    </article>
  );
}
