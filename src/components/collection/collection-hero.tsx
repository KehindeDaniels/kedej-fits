import Image from "next/image";
import type { ReactNode } from "react";
import type { CatalogueImage } from "@/types/catalogue";

/**
 * Split editorial hero for the collection pages. Desktop: copy on the left
 * half, the garment photographed on the right. Mobile: the photo fills the
 * frame and the copy sits on a dark fade at the bottom — not a squeezed
 * two-column layout.
 */
export function CollectionHero({
  eyebrow,
  title,
  intro,
  image,
  backdrop,
  above,
  below,
  aside,
  monogram,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: string;
  image?: CatalogueImage;
  backdrop?: string;
  /** Sits above the eyebrow — breadcrumbs. */
  above?: ReactNode;
  /** Sits under the intro. */
  below?: ReactNode;
  /** Right-edge annotation on desktop (e.g. piece count). */
  aside?: ReactNode;
  /** Letter set large in place of a missing image. */
  monogram?: string;
}) {
  return (
    <section className="relative isolate flex min-h-[86svh] flex-col overflow-hidden bg-[#0c0a08] text-ivory md:h-[min(80svh,780px)] md:min-h-[600px]">
      <div className="absolute inset-0 -z-10 md:left-[42%]">
        {backdrop && (
          <Image
            src={backdrop}
            alt=""
            fill
            loading="eager"
            sizes="(min-width: 768px) 58vw, 100vw"
            className="object-cover"
          />
        )}
        {image ? (
          /* Starts below the site nav so a figure's head is never cropped by it. */
          <div className="absolute inset-x-0 top-20 bottom-0 md:top-[12%]">
            <Image
              src={image.url}
              alt={image.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 768px) 58vw, 100vw"
              style={{
                objectPosition:
                  image.position ?? (image.cutout ? "50% 100%" : "50% 0%"),
              }}
              className={
                image.cutout ? "object-contain p-[8%] pb-0" : "object-cover"
              }
            />
          </div>
        ) : (
          <div
            aria-hidden
            className="absolute inset-0 flex items-center justify-center font-display text-[clamp(14rem,30vw,26rem)] leading-none text-gold/15 italic"
          >
            {monogram}
          </div>
        )}
        {/* Fade into the copy: upward on mobile, from the left on desktop. */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0a08] via-[#0c0a08]/55 to-[#0c0a08]/10 md:bg-gradient-to-r md:from-[#0c0a08] md:via-[#0c0a08]/20 md:to-transparent" />
      </div>

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-end px-6 pt-32 pb-12 sm:px-10 md:justify-center md:pt-28 md:pb-16 xl:px-16">
        <div className="max-w-xl md:w-1/2 md:max-w-none md:pr-10">
          {above}
          <h1>
            <span className="block text-[11px] tracking-[0.34em] text-ivory/70">{eyebrow}</span>{" "}
            <span className="mt-5 block max-w-[14ch] font-display text-[clamp(2.75rem,11vw,3.75rem)] leading-[0.98] tracking-[-0.01em] md:text-[clamp(3.25rem,5.2vw,5.25rem)]">
              {title}
            </span>
          </h1>
          <span aria-hidden className="mt-7 block h-px w-12 bg-gold/70" />
          <p className="mt-7 max-w-[38ch] font-display text-[1.1rem] leading-snug text-ivory/80 md:text-[1.25rem]">
            {intro}
          </p>
          {below}
        </div>
      </div>

      {aside && (
        <div className="absolute top-1/2 right-6 hidden -translate-y-1/2 sm:right-10 lg:block xl:right-16">
          {aside}
        </div>
      )}
    </section>
  );
}
