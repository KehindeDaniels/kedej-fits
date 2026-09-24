import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Navigation } from "@/components/layout/navigation";

const CATEGORIES = ["NATIVE", "SUITS", "SENATOR"];

/**
 * Desktop/tablet hero (`sm` and up) — the single pre-composited reference
 * photo (hero-scene.png) with real HTML text overlaid. Text positions below
 * are measured as pixel fractions of the actual 1536×1024 reference comp
 * (docs/assets), not eyeballed: headline block 19%–53% of height,
 * NATIVE/SUITS/SENATOR at 55.5%, CTA 60.5–65.6%, scroll cue 70–78%,
 * "MORE THAN CLOTHES" and "LAGOS, NIGERIA" share the same ~89–92% baseline.
 * Assumes a roughly centered object-fit: cover crop — exact alignment still
 * depends on the viewport's own aspect ratio, which this environment has no
 * way to screenshot and verify directly.
 */
export function HeroDesktop() {
  return (
    <section className="relative hidden h-svh w-full overflow-hidden bg-ink sm:block">
      <Image
        src="/images/hero/hero-scene.png"
        alt="Three men in tailored menswear — Agbada, suit, and Senator wear — on an architectural stone stairway"
        fill
        priority
        sizes="100vw"
        className="object-fill object-center aspect-auto"
      />

      <Navigation />

      {/* Right column — spans 22.5% to 92% of height, matching the measured comp */}
      <div className="absolute top-[22.5%] right-6 bottom-[8%] z-20 hidden flex-col justify-between text-ivory md:right-10 md:flex">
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

      {/* Primary copy block — starts at 15% (the "01—03" marker), matching the comp */}
      <div className="absolute inset-x-0 top-[15%] z-20 max-w-md px-6 text-ink md:px-10 lg:max-w-lg">
        <p className="mb-4 flex items-center gap-3 text-xs tracking-[0.3em] text-ink/70">
          <span>01</span>
          <span className="h-px w-8 bg-ink/40" />
          <span>03</span>
        </p>

        <h1 className="font-display text-6xl leading-[0.95] md:text-7xl">
          African
          <br />
          Heritage.
          <br />
          Modern
          <br />
          <span className="italic text-gold">Expression.</span>
        </h1>

        <p className="mt-6 text-sm tracking-[0.3em] text-ink/80">
          {CATEGORIES.join(" / ")}
        </p>
        <span className="mt-3 block h-px w-16 bg-ink/30" />

        <Link
          href="/collections"
          className="mt-8 inline-flex items-center gap-3 bg-ink px-7 py-4 text-xs tracking-[0.25em] text-ivory transition-opacity hover:opacity-85"
        >
          EXPLORE THE COLLECTION
          <ArrowRight className="size-4 shrink-0" strokeWidth={1.5} />
        </Link>

        <div className="mt-10 flex flex-col items-start gap-3">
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

      {/* Brand metadata — bottom-left, baseline matched to "MORE THAN CLOTHES" at ~89-92% */}
      <div className="absolute inset-x-0 bottom-[8%] z-20 px-6 text-[11px] tracking-[0.2em] text-ink/70 md:px-10">
        <span className="mb-2 block h-px w-10 bg-ink/30" />
        LAGOS, NIGERIA
        <br />
        EST. 2020
      </div>
    </section>
  );
}
