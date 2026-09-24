import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Navigation } from "@/components/layout/navigation";

const CATEGORIES = ["NATIVE", "SUITS", "SENATOR"];

/**
 * Mobile hero (below `sm`) — a purpose-built portrait composition from the
 * layered assets (background plate + individual model cutouts), not a crop
 * of the desktop photo. There is no reference comp at this aspect ratio
 * (brief §59 calls for mobile to have its own composition, not a squeezed
 * desktop one) — so "match the reference" doesn't apply here the way it
 * does on desktop; this is an honest, reasoned composition, not a measured
 * one. Three full-size figures side by side don't fit a ~375px viewport
 * legibly, so Senator drops out and Agbada (the narrative's primary
 * figure, brief §9) leads, with Suit partially visible at the edge.
 */
export function HeroMobile() {
  return (
    <section className="relative block h-svh w-full overflow-hidden bg-ink sm:hidden">
      <Image
        src="/images/hero/hero-background.png"
        alt="Sunlit architectural stone stairway and wall"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[25%_60%]"
      />

      <div className="absolute bottom-0 left-[6%] z-10 aspect-1331/1182 h-[42%]">
        <Image
          src="/images/hero/model-agbada-sitting.png"
          alt="Model seated in an embroidered brown Agbada"
          fill
          priority
          sizes="42vw"
          className="object-contain object-bottom"
        />
      </div>

      <div className="absolute right-[-6%] bottom-[3%] z-9 aspect-1024/1536 h-[40%]">
        <Image
          src="/images/hero/model-suit-standing.png"
          alt="Model standing in a tailored black suit"
          fill
          priority
          sizes="26vw"
          className="object-contain object-bottom"
        />
      </div>

      <Navigation />

      <div className="absolute inset-x-0 top-[14%] z-20 max-w-[85%] px-6 text-ink">
        <p className="mb-3 flex items-center gap-3 text-xs tracking-[0.3em] text-ink/70">
          <span>01</span>
          <span className="h-px w-8 bg-ink/40" />
          <span>03</span>
        </p>

        <h1 className="font-display text-[2.75rem] leading-[0.95]">
          African
          <br />
          Heritage.
          <br />
          Modern
          <br />
          <span className="italic text-gold">Expression.</span>
        </h1>

        <p className="mt-5 text-xs tracking-[0.25em] text-ink/80">
          {CATEGORIES.join(" / ")}
        </p>
        <span className="mt-3 block h-px w-16 bg-ink/30" />

        <Link
          href="/collections"
          className="mt-7 inline-flex items-center gap-3 bg-ink px-6 py-3.5 text-xs tracking-[0.15em] text-ivory transition-opacity hover:opacity-85"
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

      <div className="absolute inset-x-0 bottom-6 z-20 px-6 text-[11px] tracking-[0.2em] text-ink/70">
        <span className="mb-2 block h-px w-10 bg-ink/30" />
        LAGOS, NIGERIA
        <br />
        EST. 2020
      </div>
    </section>
  );
}
