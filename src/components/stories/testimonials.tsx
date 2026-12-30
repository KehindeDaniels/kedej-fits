"use client";

import { useEffect, useState, type ComponentType } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StoryCard } from "@/components/stories/story-card";
import { StoryViewer } from "@/components/stories/story-viewer";
import type { ShareStoryDialog } from "@/components/stories/share-story-dialog";
import type { ClientStoryWithProduct } from "@/types/story";

/* Staggered drop per column, so the grid reads as an editorial spread
   rather than a row of review cards. */
const OFFSET = ["", "md:mt-28", "md:mt-14"];

const SIZES = "(min-width: 768px) 31vw, (min-width: 640px) 46vw, 80vw";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Client testimonials as a customer-powered lookbook. Every testimonial
 * leads to WhatsApp — about the linked piece, or about the look itself — so
 * social proof doubles as a way to start a conversation.
 *
 * `home` is the curated homepage section; `page` is the full /testimonials
 * wall, which also opens a testimonial from a shared link
 * (/testimonials?testimonial=<id>).
 */
export function Testimonials({
  stories,
  pieces,
  variant = "home",
}: {
  stories: ClientStoryWithProduct[];
  /** Product names offered in the testimonial form. */
  pieces: string[];
  variant?: "home" | "page";
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [sharing, setSharing] = useState(false);
  // The form brings the upload and validation libraries with it — more script
  // than the rest of the page — so it is fetched when someone opens it.
  const [Dialog, setDialog] = useState<ComponentType<Parameters<typeof ShareStoryDialog>[0]>>();
  const [formState, setFormState] = useState<"idle" | "loading" | "failed">("idle");
  const isPage = variant === "page";

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("testimonial");
    const index = id ? stories.findIndex((s) => s.id === id) : -1;
    if (index < 0) return;
    const frame = requestAnimationFrame(() => setOpenIndex(index));
    return () => cancelAnimationFrame(frame);
  }, [stories]);

  const share = async () => {
    if (Dialog) return setSharing(true);
    setFormState("loading");
    try {
      const { ShareStoryDialog } = await import("@/components/stories/share-story-dialog");
      setDialog(() => ShareStoryDialog);
      setSharing(true);
      setFormState("idle");
    } catch {
      setFormState("failed");
    }
  };

  const shareButton = (className: string) => (
    <button
      type="button"
      onClick={share}
      aria-busy={formState === "loading"}
      className={`group min-h-12 items-center justify-center gap-4 border border-ink/30 px-7 text-[11px] tracking-[0.28em] transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink ${className}`}
    >
      LEAVE A TESTIMONIAL
      <ArrowRight
        className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
        strokeWidth={1.25}
      />
    </button>
  );

  const viewAll = (className: string) => (
    <Link
      href="/testimonials"
      className={`group hit-area items-center gap-4 text-[11px] tracking-[0.3em] transition-opacity hover:opacity-70 ${className}`}
    >
      VIEW ALL TESTIMONIALS
      <ArrowRight
        className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
        strokeWidth={1.25}
      />
    </Link>
  );

  return (
    <section
      id="testimonials"
      aria-labelledby={isPage ? undefined : "testimonials-heading"}
      aria-label={isPage ? "Client testimonials" : undefined}
      className={`bg-ivory text-ink ${isPage ? "py-16 md:py-20" : "py-24 md:py-28 xl:py-36"}`}
    >
      <div className="mx-auto max-w-[1600px] px-6 sm:px-10 xl:px-16">
        {isPage ? (
          <div className="flex flex-wrap items-center justify-between gap-6 border-b border-ink/10 pb-6">
            <p className="text-[11px] tracking-[0.3em] text-ink/70 tabular-nums">
              {pad(stories.length)} {stories.length === 1 ? "TESTIMONIAL" : "TESTIMONIALS"}
            </p>
            {shareButton("hidden sm:inline-flex")}
          </div>
        ) : (
          <div className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-6">
            <div className="lg:col-span-7">
              <p data-reveal="fade" className="text-[11px] tracking-[0.34em] text-ink/60">TESTIMONIALS</p>
              <h2
                id="testimonials-heading"
                data-reveal="heading"
                className="mt-5 font-display text-[clamp(2.75rem,11vw,3.75rem)] leading-[0.95] tracking-[-0.01em] md:text-[clamp(3.75rem,6.4vw,6rem)]"
              >
                What Our Clients Say.
              </h2>
            </div>
            <div className="mt-6 lg:col-span-5 lg:mt-0 lg:justify-self-end">
              <p data-reveal="words" className="max-w-[32ch] font-display text-[1.1rem] leading-snug text-ink/70 md:text-[1.3rem]">
                Real clients. Real moments. Every piece made by hand, worn the
                way it was meant to be.
              </p>
              <div data-reveal="fade" className="mt-8 hidden flex-wrap items-center gap-x-8 gap-y-4 md:flex">
                {shareButton("inline-flex")}
                {stories.length > 0 && viewAll("inline-flex")}
              </div>
            </div>
          </div>
        )}
      </div>

      {stories.length > 0 ? (
        <ul
          aria-label="Client testimonials"
          className={
            isPage
              ? "mx-auto mt-12 grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-16 px-6 sm:grid-cols-2 sm:px-10 md:mt-16 md:grid-cols-3 md:gap-y-20 xl:gap-x-12 xl:px-16"
              : "relative mx-auto mt-14 flex max-w-[1600px] snap-x snap-mandatory scroll-px-6 gap-5 overflow-x-auto px-6 pb-2 [scrollbar-width:none] sm:scroll-px-10 sm:px-10 md:mt-20 md:grid md:snap-none md:grid-cols-3 md:items-start md:gap-x-8 md:gap-y-20 md:overflow-visible xl:gap-x-12 xl:px-16 [&::-webkit-scrollbar]:hidden"
          }
        >
          {stories.map((story, i) => (
            <li
              key={story.id}
              className={`${isPage ? "" : "w-[80%] shrink-0 snap-start sm:w-[46%] md:w-auto"} ${OFFSET[i % 3]}`}
            >
              <StoryCard story={story} sizes={SIZES} onOpen={() => setOpenIndex(i)} />
            </li>
          ))}
        </ul>
      ) : (
        isPage && (
          <div className="mx-auto max-w-xl px-6 py-24 text-center">
            <p className="font-display text-[clamp(2rem,6vw,2.75rem)] leading-tight">
              Be the first to share your experience.
            </p>
            <p className="mx-auto mt-4 max-w-[38ch] font-display text-[1.1rem] leading-snug text-ink/60">
              Send us your photos and a few words about your KAYDEJ FITS piece.
            </p>
          </div>
        )
      )}

      {!isPage && stories.length > 0 && (
        <div className="mt-10 px-6 sm:px-10 md:hidden">{viewAll("flex")}</div>
      )}

      {/* The invitation — the section's second purpose. */}
      <div className="mx-auto mt-20 max-w-[1600px] px-6 sm:px-10 md:mt-28 xl:px-16">
        <span aria-hidden="true" data-reveal="line" className="block h-px bg-ink/15" />
        <div className="flex flex-col items-start gap-6 pt-10 md:flex-row md:items-center md:justify-between">
          <p data-reveal="words" className="font-display text-[1.6rem] leading-tight md:text-[2rem]">
            Worn KAYDEJ FITS?{" "}
            <span className="text-ink/60">Tell us about your experience.</span>
          </p>
          {shareButton("flex w-full shrink-0 md:inline-flex md:w-auto")}
        </div>
        <p role="status" className="mt-4 text-sm text-ink/70 empty:mt-0">
          {formState === "failed" &&
            "The form didn’t load. Check your connection and try again."}
        </p>
      </div>

      <StoryViewer
        stories={stories}
        index={openIndex}
        onNavigate={setOpenIndex}
        onClose={() => setOpenIndex(null)}
      />
      {Dialog && <Dialog open={sharing} onClose={() => setSharing(false)} pieces={pieces} />}
    </section>
  );
}
