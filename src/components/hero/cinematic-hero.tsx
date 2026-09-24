import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Navigation } from "@/components/layout/navigation";

const CATEGORIES = ["NATIVE", "SUITS", "SENATOR"];

/**
 * Static hero — the accessible, always-available baseline. Composited from
 * a clean background plate + three real alpha-cutout model layers (see
 * public/images/hero/) rather than one flattened photo, so it's the correct
 * foundation for the future GSAP scroll sequence (brief §8–§15): swap these
 * static positions for ScrollTrigger-driven ones later, same layers.
 * This markup also serves as the `prefers-reduced-motion` / load-failure
 * fallback for that future sequence (brief §126–§127).
 *
 * Positioning below is a measured-by-eye pass against the reference comp
 * (docs/assets), not a pixel-diffed one — no screenshot tool is available
 * in this environment to verify visually. Treat these percentages as a
 * starting point to nudge from real screenshots, not as final.
 */
export function CinematicHero() {
  return (
    <section className="relative h-svh w-full overflow-hidden bg-ink">
      <Image
        src="/images/hero/hero-background.png"
        alt="Sunlit architectural stone stairway and wall"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[25%_60%] sm:object-[35%_58%] md:object-[50%_55%]"
      />

      {/*
        Model layers — bottom-anchored directly against the section, sized
        off each cutout's native aspect ratio. Mobile is a deliberately
        simplified composition (brief §59, §91: mobile doesn't need to
        replicate the desktop crop 1:1) — three full figures side by side
        don't fit a ~375px viewport at a legible size, so Senator drops out
        below `sm` and Agbada (the narrative's primary figure, brief §9)
        leads, with Suit partially visible at the edge.
      */}
      <div className="absolute bottom-0 left-[6%] z-10 aspect-1331/1182 h-[42%] sm:left-[18%] sm:h-[54%] md:left-[21%] md:h-[60%]">
        <Image
          src="/images/hero/model-agbada-sitting.png"
          alt="Model seated in an embroidered brown Agbada"
          fill
          priority
          sizes="(min-width: 768px) 26vw, 42vw"
          className="object-contain object-bottom"
        />
      </div>

      <div className="absolute right-[-6%] bottom-[3%] z-9 aspect-1024/1536 h-[40%] sm:right-auto sm:bottom-[9%] sm:left-[48%] sm:h-[62%] md:h-[68%]">
        <Image
          src="/images/hero/model-suit-standing.png"
          alt="Model standing in a tailored black suit"
          fill
          priority
          sizes="(min-width: 768px) 15vw, 26vw"
          className="object-contain object-bottom"
        />
      </div>

      <div className="absolute right-[12%] bottom-[7%] z-8 hidden aspect-1024/1536 h-[52%] sm:block sm:h-[60%] md:right-[14%] md:h-[65%]">
        <Image
          src="/images/hero/model-senator-standing.png"
          alt="Model standing in a white Senator wear"
          fill
          priority
          sizes="(min-width: 768px) 15vw, 24vw"
          className="object-contain object-bottom"
        />
      </div>

      <Navigation />

      {/* Story index — right edge, spans the full column like the reference */}
      <div className="absolute inset-y-0 right-6 z-20 hidden flex-col justify-between py-[18%] text-ivory md:right-10 md:flex">
        <span className="text-right text-[10px] leading-relaxed tracking-[0.3em]">
          TRADITION
          <br />
          TAILORED
          <br />
          FOR TODAY
        </span>
        <ol className="flex flex-col items-end gap-4 border-t border-ivory/30 pt-6 text-[11px] tracking-[0.2em]">
          {CATEGORIES.map((category, i) => (
            <li
              key={category}
              className={i === 0 ? "text-ivory" : "text-ivory/40"}
              aria-current={i === 0 ? "step" : undefined}
            >
              {String(i + 1).padStart(2, "0")}
            </li>
          ))}
        </ol>
        <span className="border-t border-ivory/30 pt-6 text-right text-[10px] leading-relaxed tracking-[0.3em]">
          MORE THAN
          <br />
          CLOTHES
        </span>
      </div>

      {/* Primary copy block */}
      <div className="absolute inset-x-0 top-[13%] z-20 max-w-[85%] px-6 text-ink sm:max-w-md md:px-10 lg:max-w-lg">
        <p className="mb-3 flex items-center gap-3 text-xs tracking-[0.3em] text-ink/70 sm:mb-4">
          <span>01</span>
          <span className="h-px w-8 bg-ink/40" />
          <span>03</span>
        </p>

        <h1 className="font-display text-[2.75rem] leading-[0.95] sm:text-6xl md:text-7xl">
          African
          <br />
          Heritage.
          <br />
          Modern
          <br />
          <span className="italic text-gold">Expression.</span>
        </h1>

        <p className="mt-5 text-xs tracking-[0.25em] text-ink/80 sm:mt-6 sm:text-sm sm:tracking-[0.3em]">
          {CATEGORIES.join(" / ")}
        </p>
        <span className="mt-3 block h-px w-16 bg-ink/30" />

        <Link
          href="/collections"
          className="mt-7 inline-flex items-center gap-3 bg-ink px-6 py-3.5 text-xs tracking-[0.15em] text-ivory transition-opacity hover:opacity-85 sm:mt-8 sm:px-7 sm:py-4 sm:tracking-[0.25em]"
        >
          EXPLORE THE COLLECTION
          <ArrowRight className="size-4 shrink-0" strokeWidth={1.5} />
        </Link>

        <div className="mt-8 flex flex-col items-start gap-3">
          <span className="text-[10px] tracking-[0.3em] text-ink/60">
            SCROLL TO EXPLORE
          </span>
          <span className="flex size-9 items-center justify-center rounded-full border border-ink/30">
            <ArrowDown
              className="size-4 animate-[scroll-cue_2.4s_ease-in-out_infinite] motion-reduce:animate-none"
              strokeWidth={1.5}
            />
          </span>
        </div>
      </div>

      {/* Brand metadata — bottom-left, the sole bottom-pinned text element */}
      <div className="absolute inset-x-0 bottom-6 z-20 px-6 text-[11px] tracking-[0.2em] text-ink/70 sm:bottom-8 md:px-10">
        <span className="mb-2 block h-px w-10 bg-ink/30" />
        LAGOS, NIGERIA
        <br />
        EST. 2020
      </div>
    </section>
  );
}
