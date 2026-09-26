import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Navigation } from "@/components/layout/navigation";

const CATEGORIES = ["NATIVE", "SUITS", "SENATOR"];

/**
 * Desktop/tablet art direction (`md` and up) — preserved as-is per the
 * user's own tuning pass (see public/images/hero/mobileref.md); mobile
 * gets a deliberately different composition in mobile-hero.tsx rather than
 * a scaled-down version of this one.
 */
export function DesktopHero() {
  return (
    <section
      className="
        relative
        isolate
        hidden
        h-dvh
        max-h-dvh
        min-h-0
        w-full
        overflow-hidden
        bg-ink
        md:block
      "
    >
      {/* =========================================================
          BACKGROUND
         ========================================================= */}
      <Image
        src="/images/hero/hero-background.png"
        alt="Sunlit architectural stone stairway and wall"
        fill
        priority
        sizes="100vw"
        className="
          object-cover
          object-[50%_67%]
          sm:object-[50%_66%]
          md:object-[50%_65%]
          lg:object-[50%_64%]
        "
      />

      {/* =========================================================
          SEATED AG BADA MODEL
         ========================================================= */}
      <div
        className="
          absolute
          bottom-0
          left-[18%]
          z-10
          aspect-[1331/1182]
          h-[72vh]
          sm:left-[18%]
          md:left-[18.5%]
          lg:left-[19%]
        "
      >
        <Image
          src="/images/hero/model-agbada-sitting.png"
          alt="Model seated in an embroidered brown Agbada"
          fill
          priority
          sizes="32vw"
          className="object-contain object-bottom"
        />
      </div>

      {/* =========================================================
          BLACK SUIT MODEL
         ========================================================= */}
      <div
        className="
          absolute
          bottom-0
          left-[44%]
          z-[9]
          aspect-[1024/1536]
          h-[76vh]
          sm:left-[44%]
          md:left-[44.5%]
          lg:left-[45%]
        "
      >
        <Image
          src="/images/hero/model-suit-standing.png"
          alt="Model standing in a tailored black suit"
          fill
          priority
          sizes="20vw"
          className="object-contain object-bottom"
        />
      </div>

      {/* =========================================================
          WHITE SENATOR MODEL
         ========================================================= */}
      <div
        className="
          absolute
          bottom-0
          right-[7%]
          z-[8]
          hidden
          aspect-[1024/1536]
          h-[75vh]
          sm:block
          md:right-[7.5%]
          lg:right-[8%]
        "
      >
        <Image
          src="/images/hero/model-senator-standing.png"
          alt="Model standing in a white Senator outfit"
          fill
          priority
          sizes="20vw"
          className="object-contain object-bottom"
        />
      </div>

      {/* =========================================================
          HEADER NAVIGATION
         ========================================================= */}
      <Navigation />

      {/* =========================================================
          RIGHT STORY NAVIGATION
         ========================================================= */}
      <div
        className="
          absolute
          inset-y-0
          right-[4.8vw]
          z-30
          hidden
          flex-col
          justify-between
          py-[15vh]
          text-ivory
          md:flex
        "
      >
        <span
          className="
            text-right
            text-[10px]
            leading-[2.15]
            tracking-[0.32em]
          "
        >
          TRADITION
          <br />
          TAILORED
          <br />
          FOR TODAY
        </span>

        <ol
          className="
            flex
            flex-col
            items-end
            gap-4
            border-t
            border-ivory/30
            pt-6
            text-[11px]
            tracking-[0.2em]
          "
        >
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

        <span
          className="
            border-t
            border-ivory/30
            pt-6
            text-right
            text-[10px]
            leading-[2.15]
            tracking-[0.32em]
          "
        >
          MORE THAN
          <br />
          CLOTHES
        </span>
      </div>

      {/* =========================================================
          HERO COPY
         ========================================================= */}
      <div
        className="
          absolute
          left-[5vw]
          top-[15vh]
          z-30
          text-ink
        "
      >
        {/* Slide counter */}
        <p
          className="
            mb-[2.5vh]
            flex
            items-center
            gap-3
            text-[10px]
            tracking-[0.3em]
            text-ink/70
            sm:text-xs
          "
        >
          <span>01</span>

          <span className="h-px w-8 bg-ink/40" />

          <span>03</span>
        </p>

        {/* =======================================================
            HEADLINE
           ======================================================= */}
        <h1
          className="
            font-display
            text-[clamp(4.25rem,5.1vw,6rem)]
            leading-[0.9]
            tracking-[-0.035em]
          "
        >
          African
          <br />
          Heritage.
          <br />
          Modern
          <br />
          <span className="italic text-gold">Expression.</span>
        </h1>

        {/* Categories */}
        <p
          className="
            mt-[3vh]
            text-[10px]
            tracking-[0.3em]
            text-ink/80
            sm:text-xs
            md:text-sm
          "
        >
          {CATEGORIES.join(" / ")}
        </p>

        {/* Divider */}
        <span
          className="
            mt-[1.5vh]
            block
            h-px
            w-[70px]
            bg-ink/30
          "
        />

        {/* CTA */}
        <Link
          href="/collections"
          className="
            mt-[2.5vh]
            inline-flex
            items-center
            gap-4
            bg-ink
            px-7
            py-4
            text-[10px]
            tracking-[0.23em]
            text-ivory
            transition-opacity
            hover:opacity-85
            sm:px-8
            sm:py-[17px]
            sm:text-xs
          "
        >
          EXPLORE THE COLLECTION
          <ArrowRight className="size-4 shrink-0" strokeWidth={1.5} />
        </Link>

        {/* Scroll cue */}
        <div
          className="
            mt-[2.5vh]
            flex
            flex-col
            items-start
            gap-2.5
          "
        >
          <span
            className="
              text-[9px]
              tracking-[0.3em]
              text-ink/60
              sm:text-[10px]
            "
          >
            SCROLL TO EXPLORE
          </span>

          <span
            className="
              flex
              size-9
              items-center
              justify-center
              rounded-full
              border
              border-ink/30
              sm:size-10
            "
          >
            <ArrowDown
              className="
                size-4
                animate-[scroll-cue_2.4s_ease-in-out_infinite]
                motion-reduce:animate-none
              "
              strokeWidth={1.5}
            />
          </span>
        </div>
      </div>

      {/* =========================================================
          LOCATION / BRAND METADATA
         ========================================================= */}
      <div
        className="
          absolute
          bottom-[4vh]
          left-[5vw]
          z-30
          text-[9px]
          tracking-[0.25em]
          text-ink/70
          sm:text-[10px]
        "
      >
        <span
          className="
            mb-2.5
            block
            h-px
            w-9
            bg-ink/30
            sm:w-12
          "
        />
        LAGOS, NIGERIA
        <br />
        EST. 2020
      </div>
    </section>
  );
}
