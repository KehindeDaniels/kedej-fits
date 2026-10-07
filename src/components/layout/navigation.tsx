import Link from "next/link";
import { Search } from "lucide-react";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { NAV_LINKS } from "@/components/layout/nav-links";

interface NavigationProps {
  /**
   * Nav sits over a photograph rather than a solid dark block. Difference
   * blend reads clean over a near-solid dark fill (bg-ink/bg-brown — most
   * pages), because inverting white against near-black lands back near
   * white. Over a photo's varying tones it doesn't: inverting white against
   * warm mid-tone stone lands on a muddy blue-gray. Photo contexts use a
   * fixed dark scrim + solid white text instead, which is tone-independent.
   */
  overPhoto?: boolean;
}

/** Overlays the top of the page and scrolls away with it — deliberately not
 * sticky, so it never covers the sections below. Below xl it matches the
 * homepage's mobile header: brand left, search and menu right. */
export function Navigation({ overPhoto = false }: NavigationProps) {
  return (
    <header
      className={`absolute inset-x-0 top-0 z-40 ${overPhoto ? "" : "mix-blend-difference"}`}
    >
      {overPhoto && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[16vh] bg-gradient-to-b from-black/60 via-black/25 to-transparent"
        />
      )}

      {/*
        Flex (brand ↔ actions) until xl; from xl a 1fr / auto / 1fr grid keeps
        the links truly centred whatever the width of the sides.
      */}
      <nav className="flex items-start justify-between px-[6.5vw] pt-[3.2vh] text-white md:items-center md:px-19 md:pt-10 xl:grid xl:grid-cols-[1fr_auto_1fr]">
        <Link
          href="/"
          aria-label="KEDEJ FITS home"
          className="flex shrink-0 flex-col leading-none justify-self-start"
        >
          <span className="font-display text-[1.7rem] leading-none tracking-[0.14em] md:text-3xl md:tracking-[0.18em]">
            KEDEJ FITS
          </span>
          <span className="mt-1.5 text-[7px] tracking-[0.38em] text-white/80 md:mt-1 md:text-[10px] md:tracking-[0.35em] md:text-white/70">
            BESPOKE MENSWEAR
          </span>
        </Link>

        <ul className="hidden items-center justify-center gap-8 font-display text-[15px] whitespace-nowrap xl:flex 2xl:gap-10">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="transition-opacity hover:opacity-60">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-[6vw] pt-0.5 justify-self-end md:gap-5 md:pt-0">
          <button
            type="button"
            aria-label="Search"
            className="flex size-9 items-center justify-center transition-opacity hover:opacity-70"
          >
            <Search className="size-[25px] md:size-4.5" strokeWidth={1.25} />
          </button>
          <Link
            href="/bespoke"
            className="hidden items-center border border-white/70 px-5 py-2.5 text-xs tracking-[0.2em] whitespace-nowrap transition-colors hover:border-white hover:bg-white/10 md:flex"
          >
            BOOK A FITTING
          </Link>
          <MobileMenu
            links={NAV_LINKS}
            triggerClassName="flex size-9 items-center justify-center xl:hidden"
            iconClassName="size-[30px] md:size-6"
            iconStrokeWidth={1.15}
          />
        </div>
      </nav>
    </header>
  );
}
