"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { CataloguePlate } from "@/components/collection/catalogue-plate";
import { StoryWhatsAppLink } from "@/components/stories/story-whatsapp-link";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { formatPrice, productHref } from "@/lib/data/catalogue-utils";
import type { ClientStoryWithProduct } from "@/types/story";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Full-screen editorial story: the client's photographs on one side
 * (swipe, arrows or ← →), their words and the piece they wore on the other.
 * Built on <dialog> so focus, Escape and the inert background come native.
 */
export function StoryViewer({
  stories,
  index,
  onNavigate,
  onClose,
}: {
  stories: ClientStoryWithProduct[];
  /** Open story, or null when closed. */
  index: number | null;
  onNavigate: (index: number) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = index !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useScrollLock(open);

  const story = index !== null ? stories[index] : undefined;
  const count = stories.length;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label={story ? `${story.name}'s story` : "Client story"}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#0c0a08] p-0 text-ivory backdrop:bg-black/80 open:animate-in open:fade-in-0 open:duration-300"
    >
      {story && index !== null && (
        <StoryLayout
          key={story.id}
          story={story}
          position={index}
          count={count}
          onPrev={() => onNavigate((index - 1 + count) % count)}
          onNext={() => onNavigate((index + 1) % count)}
          onClose={() => dialogRef.current?.close()}
        />
      )}
    </dialog>
  );
}

function StoryLayout({
  story,
  position,
  count,
  onPrev,
  onNext,
  onClose,
}: {
  story: ClientStoryWithProduct;
  position: number;
  count: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const reelRef = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const { product, media } = story;

  // Only the slide in view may play.
  useEffect(() => {
    Array.from(reelRef.current?.children ?? []).forEach((slideEl, n) => {
      if (n !== slide) slideEl.querySelector("video")?.pause();
    });
  }, [slide]);

  const goTo = (i: number) => {
    const reel = reelRef.current;
    if (!reel) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reel.scrollTo({ left: i * reel.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLElement && e.target.closest("a, button")) return;
    if (e.key === "ArrowRight" && slide < media.length - 1) goTo(slide + 1);
    if (e.key === "ArrowLeft" && slide > 0) goTo(slide - 1);
  };

  return (
    <div
      onKeyDown={onKeyDown}
      className="flex h-full flex-col overflow-y-auto md:flex-row md:overflow-hidden"
    >
      {/* ---- Photographs */}
      <div className="relative h-[68svh] shrink-0 md:h-full md:w-[58%]">
        <div
          ref={reelRef}
          onScroll={(e) => {
            const reel = e.currentTarget;
            setSlide(Math.round(reel.scrollLeft / reel.clientWidth));
          }}
          className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {media.map((item, i) => (
            <div
              key={item.url + i}
              className="relative h-full w-full shrink-0 snap-center"
              aria-hidden={i !== slide}
            >
              {item.type === "video" ? (
                <video
                  src={item.url}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={`Video from ${story.name}`}
                  className="size-full bg-ink object-contain"
                />
              ) : (
                <CataloguePlate
                  image={item}
                  backdrop={product?.collection.backdrop}
                  fallbackName={story.name}
                  sizes="(min-width: 768px) 58vw, 100vw"
                  className="h-full"
                />
              )}
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/60 to-transparent px-6 pt-16 pb-6 md:px-10 md:pb-9">
          <p className="text-[11px] tracking-[0.3em] tabular-nums">
            <span className="text-ivory">{pad(slide + 1)}</span>
            <span className="text-ivory/55"> / {pad(media.length)}</span>
          </p>
          {media.length > 1 && (
            <div className="pointer-events-auto hidden gap-3 md:flex">
              <RoundButton label="Previous photo" disabled={slide === 0} onClick={() => goTo(slide - 1)}>
                <ArrowLeft className="size-4" strokeWidth={1.25} />
              </RoundButton>
              <RoundButton
                label="Next photo"
                disabled={slide === media.length - 1}
                onClick={() => goTo(slide + 1)}
              >
                <ArrowRight className="size-4" strokeWidth={1.25} />
              </RoundButton>
            </div>
          )}
        </div>
      </div>

      {/* ---- Their words, and the piece */}
      <div className="flex flex-1 flex-col px-6 pt-10 pb-12 sm:px-10 md:overflow-y-auto md:px-12 md:pt-24 md:pb-10 xl:px-16">
        <p className="text-[11px] tracking-[0.34em] text-ivory/55 tabular-nums">
          TESTIMONIAL &middot; {pad(position + 1)} / {pad(count)}
        </p>
        <h2 className="mt-5 font-display text-[clamp(2.25rem,4vw,3.25rem)] leading-none">
          {story.name}
        </h2>
        <p className="mt-3 text-[11px] tracking-[0.3em] text-ivory/60">
          {[story.location, story.occasion].filter(Boolean).join(" · ").toUpperCase()}
        </p>

        {story.quote && (
          <blockquote className="mt-9 font-display text-[1.6rem] leading-[1.25] md:text-[1.9rem]">
            &ldquo;{story.quote}&rdquo;
          </blockquote>
        )}
        {story.story && (
          <p className="mt-6 max-w-[52ch] font-display text-[1.1rem] leading-relaxed text-ivory/70">
            {story.story}
          </p>
        )}

        <div className="mt-10 border-t border-ivory/15 pt-8">
          {product ? (
            <>
              <p className="text-[11px] tracking-[0.34em] text-ivory/55">WEARING</p>
              <p className="mt-3 flex items-baseline justify-between gap-6">
                <Link
                  href={productHref(product)}
                  className="font-display text-[1.6rem] leading-tight transition-opacity hover:opacity-75"
                >
                  {product.name}
                </Link>
                <span className="text-sm text-ivory/75 tabular-nums">
                  {formatPrice(product.price)}
                </span>
              </p>
              <p className="mt-1 text-[11px] tracking-[0.3em] text-ivory/50">
                {product.collection.name.toUpperCase()}
              </p>
            </>
          ) : (
            <>
              <p className="text-[11px] tracking-[0.34em] text-ivory/55">LOVE THIS LOOK?</p>
              <p className="mt-3 font-display text-[1.6rem] leading-tight">
                We can make it for you.
              </p>
              <p className="mt-2 max-w-[40ch] text-sm leading-relaxed text-ivory/60">
                Every piece is made to order — send us this look and we&rsquo;ll talk
                fabric, fit and price.
              </p>
            </>
          )}

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <StoryWhatsAppLink
              story={story}
              className="flex min-h-12 items-center justify-center gap-3 bg-ivory px-5 text-[11px] tracking-[0.24em] text-ink transition-colors duration-300 hover:bg-gold focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ivory"
            >
              <WhatsAppGlyph className="size-4 text-[#1da851]" />
              I WANT THIS LOOK
            </StoryWhatsAppLink>
            <Link
              href={product ? productHref(product) : "/bespoke"}
              className="flex min-h-12 items-center justify-center gap-3 border border-ivory/35 px-5 text-[11px] tracking-[0.24em] transition-colors duration-300 hover:border-ivory focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ivory"
            >
              {product ? "VIEW THE PIECE" : "BOOK A FITTING"}
              <ArrowRight className="size-3.5" strokeWidth={1.25} />
            </Link>
          </div>
        </div>

        {count > 1 && (
          <div className="mt-auto flex justify-between gap-6 pt-12 text-[11px] tracking-[0.3em] text-ivory/70">
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center gap-3 transition-colors hover:text-ivory"
            >
              <ArrowLeft className="size-3.5" strokeWidth={1.25} />
              PREVIOUS STORY
            </button>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-3 transition-colors hover:text-ivory"
            >
              NEXT STORY
              <ArrowRight className="size-3.5" strokeWidth={1.25} />
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close story"
        data-autofocus
        className="fixed top-4 right-4 z-10 flex size-12 items-center justify-center rounded-full bg-black/45 text-ivory backdrop-blur-sm transition-colors hover:bg-black/70 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ivory md:top-7 md:right-7"
      >
        <X className="size-5" strokeWidth={1.25} />
      </button>
    </div>
  );
}

/** Keeps the page behind a modal from scrolling while it is open. */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [locked]);
}

function RoundButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-full border border-ivory/45 transition-[background-color,border-color,opacity] hover:border-ivory hover:bg-ivory/10 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ivory disabled:opacity-30"
    >
      {children}
    </button>
  );
}
