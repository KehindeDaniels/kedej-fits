import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CatalogueImage } from "@/types/catalogue";

/**
 * Large editorial tile for /collections — the photograph carries it, the
 * copy sits on a fade at the lower left. Portrait on phones, landscape from
 * sm up with the figure held to the right.
 */
export function CollectionTile({
  href,
  name,
  tagline,
  image,
  backdrop,
  wide = false,
  sizes,
}: {
  href: string;
  name: string;
  tagline: string;
  image?: CatalogueImage;
  backdrop?: string;
  /** Spans the full grid width. */
  wide?: boolean;
  sizes: string;
}) {
  return (
    <Link
      href={href}
      className={`group relative isolate block aspect-[4/5] overflow-hidden bg-[radial-gradient(120%_90%_at_70%_20%,#4a3a2c_0%,#241b14_55%,#120d09_100%)] focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink ${
        wide ? "sm:aspect-[16/7] lg:aspect-[16/5.5]" : "sm:aspect-[7/5]"
      }`}
    >
      {backdrop && (
        <Image src={backdrop} alt="" fill sizes={sizes} className="-z-20 object-cover" />
      )}

      <div
        className={`absolute inset-0 -z-10 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] ${
          wide ? "" : "sm:left-[36%]"
        } ${image?.cutout ? "origin-bottom" : "origin-top"}`}
      >
        {image ? (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes={sizes}
            style={{ objectPosition: image.position ?? (image.cutout ? "50% 100%" : "50% 0%") }}
            className={image.cutout ? "object-contain p-[6%] pb-0" : "object-cover"}
          />
        ) : (
          <span
            aria-hidden
            className="absolute inset-0 flex items-center justify-center font-display text-[clamp(9rem,20vw,15rem)] leading-none text-gold/20 italic"
          >
            {name.charAt(0)}
          </span>
        )}
      </div>

      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/25 to-transparent sm:bg-gradient-to-r sm:from-black/70 sm:via-black/25" />

      <div className="flex h-full flex-col justify-end p-6 text-ivory sm:p-8 lg:p-10 xl:p-12">
        <h2 className="font-display text-[clamp(2.4rem,4.2vw,3.5rem)] leading-none">
          {name}
        </h2>
        <p className="mt-3 max-w-[22ch] font-display text-[1.05rem] leading-snug text-ivory/80 md:text-[1.15rem]">
          {tagline}
        </p>
        <span className="mt-6 inline-flex items-center gap-4 text-[11px] tracking-[0.3em]">
          <span className="flex size-10 items-center justify-center rounded-full border border-ivory/55 transition-colors duration-300 group-hover:border-ivory group-hover:bg-ivory group-hover:text-ink">
            <ArrowRight className="size-4" strokeWidth={1.25} />
          </span>
          EXPLORE
        </span>
      </div>
    </Link>
  );
}
