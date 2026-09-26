"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Search } from "lucide-react";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { useHeroEntrance } from "@/hooks/use-hero-entrance";
import { HeroAtmosphere } from "@/components/hero/hero-atmosphere";

const CATEGORIES = ["NATIVE", "SUITS", "SENATOR"];

const NAV_LINKS = [
  { label: "Collections", href: "/collections" },
  { label: "Our Craft", href: "/#craft" },
  { label: "About", href: "/about" },
  { label: "Journal", href: "/journal" },
  { label: "Contact", href: "/contact" },
];

export function MobileHero() {
  const heroRef = useHeroEntrance<HTMLElement>();

  return (
    <section
      ref={heroRef}
      className="
        relative
        isolate
        block
        h-dvh
        max-h-dvh
        min-h-0
        w-full
        overflow-hidden
        bg-[#211b17]
        md:hidden
      "
    >
      {/* =========================================================
          ARCHITECTURAL BACKGROUND
         ========================================================= */}

      <Image
        src="/images/hero/hero-background.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="
          object-cover
          object-[57%_64%]
        "
      />

      <HeroAtmosphere variant="mobile" />

      {/* =========================================================
          CINEMATIC OVERLAYS
         ========================================================= */}

      {/* Overall contrast */}
      <div
        aria-hidden="true"
        className="
          absolute
          inset-0
          z-[1]
          bg-black/20
        "
      />

      {/* Left-side readability */}
      <div
        aria-hidden="true"
        className="
          absolute
          inset-0
          z-[2]
          bg-gradient-to-r
          from-black/40
          via-black/10
          to-transparent
        "
      />

      {/* Bottom cinematic fade */}
      <div
        aria-hidden="true"
        className="
          absolute
          inset-x-0
          bottom-0
          z-[2]
          h-[42%]
          bg-gradient-to-t
          from-black/65
          via-black/20
          to-transparent
        "
      />

      {/* Text scrim — a soft, localized patch behind the copy block specifically,
          not a full-bleed gradient. Spans the full section (no bounding box of
          its own) so the falloff has room to dissolve to nothing before hitting
          any edge — a constrained box here is what was producing the hard line.
          Sits above the models (z-8/z-10) so it also dims whatever figure is
          behind the text, below the text itself (z-30). */}
      <div
        aria-hidden="true"
        className="
          absolute
          inset-0
          z-20
          bg-[radial-gradient(ellipse_52%_32%_at_30%_49%,rgba(0,0,0,0.8),transparent_100%)]
        "
      />

      {/* =========================================================
          SUIT MODEL
          Background / taller / higher
         ========================================================= */}

      <div
        data-hero="model"
        data-hero-from="right"
        className="
          pointer-events-none
          absolute
          bottom-[0.2vh]
          right-[-25%]
          z-[8]
          aspect-[1024/1536]
          h-[85vh]
          w-auto
        "
      >
        <Image
          src="/images/hero/model-suit-standing.png"
          alt="Model standing in a tailored black suit"
          fill
          priority
          sizes="78vw"
          className="
            object-contain
            object-bottom
          "
        />
      </div>

      {/* =========================================================
          AGBADA MODEL
          Foreground / lower / dominant
         ========================================================= */}

      <div
        data-hero="model"
        data-hero-from="left"
        className="
          pointer-events-none
          absolute

          bottom-[-8vh]
          left-[-23%]
          z-[10]
          aspect-[1331/1182]
          h-[72vh]
          w-auto
        "
      >
        <Image
          src="/images/hero/model-agbada-sitting.png"
          alt="Model seated in an embroidered brown Agbada"
          fill
          priority
          sizes="105vw"
          className="
            object-contain
            object-bottom
          "
        />
      </div>

      {/* =========================================================
          HEADER
         ========================================================= */}

      <header
        data-hero="nav"
        className="
          absolute
          inset-x-0
          top-0
          z-[40]
          flex
          items-start
          justify-between
          px-[6.5vw]
          pt-[3.2vh]
        "
      >
        {/* Brand */}

        <Link
          href="/"
          aria-label="KEDEJ FITS home"
          className="
            block
            text-ivory
          "
        >
          <span
            className="
              block
              font-display
              text-[1.7rem]
              leading-none
              tracking-[0.14em]
            "
          >
            KEDEJ FITS
          </span>

          <span
            className="
              mt-1.5
              block
              text-[7px]
              leading-none
              tracking-[0.38em]
              text-ivory/80
            "
          >
            BESPOKE MENSWEAR
          </span>
        </Link>

        {/* Actions */}

        <div
          className="
            flex
            items-center
            gap-[6vw]
            pt-0.5
            text-ivory
          "
        >
          <button
            type="button"
            aria-label="Search"
            className="
              flex
              size-9
              items-center
              justify-center
            "
          >
            <Search className="size-[25px]" strokeWidth={1.25} />
          </button>

          <MobileMenu
            links={NAV_LINKS}
            triggerClassName="flex size-9 items-center justify-center"
            iconClassName="size-[30px]"
            iconStrokeWidth={1.15}
          />
        </div>
      </header>

      {/* =========================================================
          HERO COPY
         ========================================================= */}

      <div
        className="
          absolute
          left-[6.5vw]
          right-[5vw]
          top-[19vh]
          z-[30]
          text-ivory
        "
      >
        {/* =======================================================
            SLIDE COUNTER
           ======================================================= */}

        <div
          data-hero="reveal"
          className="
            mb-[2.5vh]
            flex
            items-center
            gap-3
            text-[10px]
            tracking-[0.32em]
            text-ivory/90
          "
        >
          <span>01</span>

          <span
            className="
              h-px
              w-9
              bg-ivory/70
            "
          />

          <span>03</span>
        </div>

        {/* =======================================================
            HEADLINE
           ======================================================= */}

        <h1
          data-hero="headline"
          className="
            max-w-[95vw]
            font-display
            text-[clamp(3.2rem,14.5vw,4.9rem)]
            leading-[0.98]
            tracking-[-0.005em]
            transform scale-y-95
          "
        >
          <span className="block">African</span>

          <span className="block">Heritage.</span>

          <span className="block">Modern</span>

          <span className="block italic text-gold">Expression.</span>
        </h1>

        {/* =======================================================
            CATEGORIES
           ======================================================= */}

        <p
          data-hero="reveal"
          className="
            mt-[2.5vh]
            text-[9px]
            tracking-[0.31em]
            text-ivory/90
          "
        >
          {CATEGORIES.join("  /  ")}
        </p>

        {/* =======================================================
            CTA
           ======================================================= */}

        <Link
          href="/collections"
          data-hero="reveal"
          className="
            group
            relative
            mt-[2.2vh]
            inline-flex
            h-[50px]
            items-center
            gap-4
            overflow-hidden
            border
            border-ivory/75
            bg-black/20
            px-6
            text-[9px]
            tracking-[0.24em]
            text-ivory
            backdrop-blur-[2px]
            transition-colors
            hover:bg-ivory
            hover:text-ink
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
              group-hover:hidden
            "
          />

          <span className="relative z-10">EXPLORE THE COLLECTION</span>

          <ArrowRight className="relative z-10 size-[15px]" strokeWidth={1.25} />
        </Link>
      </div>

      {/* =========================================================
          BOTTOM EDITORIAL INFORMATION
         ========================================================= */}

      <div
        className="
          absolute
          inset-x-0
          bottom-[4vh]
          z-[35]
          flex
          items-end
          justify-between
          px-[6.5vw]
          text-ivory
        "
      >
        {/* =======================================================
            LOCATION
           ======================================================= */}

        <div
          data-hero="reveal"
          className="
            w-[30%]
            text-[8px]
            leading-[2]
            tracking-[0.27em]
            text-ivory/85
          "
        >
          <span
            className="
              mb-2
              block
              h-px
              w-8
              bg-ivory/60
            "
          />

          <span className="block">LAGOS, NIGERIA</span>

          <span className="block">EST. 2020</span>
        </div>

        {/* =======================================================
            SCROLL
           ======================================================= */}

        <div
          data-hero="reveal"
          className="
            flex
            w-[30%]
            flex-col
            items-center
            gap-2
          "
        >
          <span
            className="
              text-[8px]
              tracking-[0.38em]
              text-ivory/90
            "
          >
            SCROLL
          </span>

          <span
            className="
              flex
              size-12
              items-center
              justify-center
              rounded-full
              border
              border-ivory/75
              bg-black/20
              backdrop-blur-sm
            "
          >
            <ArrowDown
              className="
                size-4
                animate-[scroll-bounce_1.8s_ease-in-out_infinite]
                motion-reduce:animate-none
              "
              strokeWidth={1.25}
            />
          </span>
        </div>

        {/* =======================================================
            TRADITION
           ======================================================= */}

        <div
          data-hero="reveal"
          className="
            w-[30%]
            text-right
            text-[8px]
            leading-[2]
            tracking-[0.3em]
            text-ivory/85
          "
        >
          <span
            className="
              mb-2
              ml-auto
              block
              h-px
              w-8
              bg-ivory/60
            "
          />

          <span className="block">TRADITION</span>

          <span className="block">TAILORED</span>

          <span className="block">FOR TODAY</span>
        </div>
      </div>
    </section>
  );
}
