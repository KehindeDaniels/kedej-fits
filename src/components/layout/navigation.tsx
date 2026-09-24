import Link from "next/link";
import { Search, Menu } from "lucide-react";
import { MobileMenu } from "@/components/layout/mobile-menu";

const NAV_LINKS = [
  { label: "Collections", href: "/collections" },
  { label: "Our Craft", href: "/#craft" },
  { label: "About", href: "/about" },
  { label: "Journal", href: "/journal" },
  { label: "Contact", href: "/contact" },
];

export function Navigation() {
  return (
    <header className="absolute inset-x-0 top-0 z-30 mix-blend-difference">
      {/* 
    Using a 3-column grid forces the center links to sit perfectly centered
    regardless of how wide the left or right content is.
  */}
      <nav className="grid grid-cols-3 items-center px-6 py-6 text-white sm:px-8 sm:py-8 md:px-[76px] md:py-10">
        {/* Left: Logo */}
        <Link
          href="/"
          className="flex shrink-0 flex-col leading-none justify-self-start"
        >
          <span className="font-display text-xl tracking-[0.14em] sm:text-2xl sm:tracking-[0.18em] md:text-3xl">
            KEDEJ FITS
          </span>
          <span className="mt-1 hidden text-[10px] tracking-[0.35em] text-white/70 sm:block">
            BESPOKE MENSWEAR
          </span>
        </Link>

        {/* Center: Nav Links */}
        <ul className="hidden items-center justify-center gap-10 font-display text-[15px] lg:flex">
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

        {/* Right: Actions */}
        <div className="flex items-center gap-5 justify-self-end">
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
          <div className="hidden lg:block">
            <Menu className="size-6" strokeWidth={1.5} />
          </div>
          <MobileMenu links={NAV_LINKS} />
        </div>
      </nav>
    </header>
  );
}
