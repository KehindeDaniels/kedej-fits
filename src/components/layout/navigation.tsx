import Link from "next/link";
import { Search } from "lucide-react";
import { MobileMenu } from "@/components/layout/mobile-menu";

const NAV_LINKS = [
  { label: "Collections", href: "/collections" },
  { label: "Our Craft", href: "/#craft" },
  { label: "About", href: "/about" },
  { label: "Journal", href: "/journal" },
  { label: "Contact", href: "/contact" },
];

/**
 * Auto-contrasting nav: every element renders white with
 * mix-blend-mode: difference, so it self-inverts per-pixel against
 * whatever's directly behind it. Necessary (not optional) on the homepage
 * hero specifically — the light/dark boundary in that photo is a diagonal
 * that cuts through the middle of the nav links themselves, so a simple
 * two-zone light/dark split can't keep every link legible; per-pixel
 * inversion is the only approach that handles a boundary running through
 * a single row of text. Works identically on solid-background pages too
 * (differences cleanly to white on dark, ink on light), so one component,
 * no per-page theme prop.
 */
export function Navigation() {
  return (
    <header className="absolute inset-x-0 top-0 z-30 mix-blend-difference">
      <nav className="flex items-center justify-between px-4 py-4 text-white sm:px-6 sm:py-5 md:px-10 md:py-6">
        <Link href="/" className="flex shrink-0 flex-col leading-none">
          <span className="font-display text-xl tracking-[0.14em] sm:text-2xl sm:tracking-[0.18em] md:text-3xl">
            KEDEJ FITS
          </span>
          <span className="mt-1 hidden text-[10px] tracking-[0.35em] text-white/70 sm:block">
            BESPOKE MENSWEAR
          </span>
        </Link>

        <ul className="hidden items-center gap-10 font-display text-[15px] lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="transition-opacity hover:opacity-60"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-5">
          <button
            type="button"
            aria-label="Search"
            className="hidden transition-opacity hover:opacity-70 md:block"
          >
            <Search className="size-4.5" strokeWidth={1.5} />
          </button>
          <Link
            href="/bespoke"
            className="hidden items-center border border-white/70 px-5 py-2.5 text-xs tracking-[0.2em] transition-colors hover:border-white hover:bg-white/10 md:flex"
          >
            BOOK A FITTING
          </Link>
          <MobileMenu links={NAV_LINKS} />
        </div>
      </nav>
    </header>
  );
}
