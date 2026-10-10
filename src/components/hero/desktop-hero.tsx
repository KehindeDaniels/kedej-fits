"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useHeroEntrance } from "@/hooks/use-hero-entrance";
import { HeroAtmosphere } from "@/components/hero/hero-atmosphere";

const CATEGORIES = ["NATIVE", "SUITS", "SENATOR"];

/**
 * Desktop/tablet art direction (`md` and up) — preserved as-is per the
 * user's own tuning pass (see public/images/hero/mobileref.md); mobile
 * gets a deliberately different composition in mobile-hero.tsx rather than
 * a scaled-down version of this one.
 */
export function DesktopHero() {
  const heroRef = useHeroEntrance<HTMLElement>();

  return (
    <section
      ref={heroRef}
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
        data-parallax="16"
        className="
          object-cover
          object-[50%_67%]
          sm:object-[50%_66%]
          md:object-[50%_65%]
          lg:object-[50%_64%]
        "
      />

      <HeroAtmosphere variant="desktop" />

      {/* =========================================================
          SEATED AG BADA MODEL
         ========================================================= */}
      <div
        data-hero="model"
        data-hero-from="left"
        data-parallax="4"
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
          sizes="32vw"
          className="object-contain object-bottom"
        />
      </div>

      {/* =========================================================
          BLACK SUIT MODEL
         ========================================================= */}
      <div
        data-hero="model"
        data-parallax="9"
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
          sizes="20vw"
          className="object-contain object-bottom"
        />
      </div>

      {/* =========================================================
          WHITE SENATOR MODEL
         ========================================================= */}
      <div
        data-hero="model"
        data-hero-from="right"
        data-parallax="9"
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
          sizes="20vw"
          className="object-contain object-bottom"
        />
      </div>

      {/* Nav itself is rendered by CinematicHero, outside this section's
          `isolate` — see that file's comment for why. */}

      {/* =========================================================
          RIGHT STORY NAVIGATION
         ========================================================= */}
      <div
        data-hero="reveal"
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
            text-[11px]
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
            text-[11px]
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
        data-parallax="-35"
        data-parallax-fade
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
          data-hero="reveal"
          className="
            mb-[2.5vh]
            flex
            items-center
            gap-3
            text-[11px]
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
          data-hero="headline"
          className="
            font-display
            text-[clamp(4.25rem,5.1vw,6rem)]
            leading-[0.9]
            tracking-[-0.035em]
          "
        >
          <span className="block">African</span>
          <span className="block">Heritage.</span>
          <span className="block">Modern</span>
          <span className="block italic text-gold">Expression.</span>
        </h1>

        {/* Categories */}
        <p
          data-hero="reveal"
          className="
            mt-[3vh]
            text-[11px]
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
          data-hero="reveal"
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
          data-hero="reveal"
          className="
            relative
            mt-[2.5vh]
            inline-flex
            items-center
            gap-4
            overflow-hidden
            bg-ink
            px-7
            py-4
            text-[11px]
            tracking-[0.23em]
            text-ivory
            transition-opacity
            hover:opacity-85
            sm:px-8
            sm:py-[17px]
            sm:text-xs
          "
        >
          <span
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              inset-y-0
              left-0
              w-1/3
              bg-gradient-to-r
              from-transparent
              via-ivory/35
              to-transparent
              motion-reduce:hidden
              animate-[cta-sheen_5s_ease-in-out_infinite]
            "
          />
          <span className="relative z-10 inline-flex items-center gap-4">
            EXPLORE THE COLLECTION
            <ArrowRight className="size-4 shrink-0" strokeWidth={1.5} />
          </span>
        </Link>

        {/* Scroll cue */}
        <div
          data-hero="reveal"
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
              text-[11px]
              tracking-[0.3em]
              text-ink/60
              sm:text-[11px]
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
                animate-[scroll-bounce_1.8s_ease-in-out_infinite]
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
        data-hero="reveal"
        className="
          absolute
          bottom-[4vh]
          left-[5vw]
          z-30
          text-[11px]
          tracking-[0.25em]
          text-ink/70
          sm:text-[11px]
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
