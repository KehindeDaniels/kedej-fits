import Link from "next/link";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const FOOTER_LINKS = [
  { label: "Collections", href: "/collections" },
  { label: "Our Craft", href: "/#craft" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "#" },
  { label: "TikTok", href: "#" },
];

export function Footer() {
  return (
    <footer className="bg-ink px-6 py-14 text-ivory md:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 border-b border-ivory/15 pb-10 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-display text-2xl tracking-[0.18em]">
            KEDEJ FITS
          </span>
          <span className="text-[10px] tracking-[0.35em] text-ivory/60">
            BESPOKE MENSWEAR
          </span>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 font-display text-sm">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-ivory/80 transition-colors hover:text-ivory"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs tracking-[0.2em]">
          <a
            href={buildWhatsAppUrl("Hello KEDEJ FITS")}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ivory/80 transition-colors hover:text-ivory"
          >
            WHATSAPP
          </a>
          {SOCIAL_LINKS.map((social) => (
            <a
              key={social.label}
              href={social.href}
              className="text-ivory/80 transition-colors hover:text-ivory"
            >
              {social.label.toUpperCase()}
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-2 pt-6 text-[11px] tracking-[0.15em] text-ivory/50 md:flex-row md:items-center md:justify-between">
        <p>LAGOS, NIGERIA</p>
        <p>© {new Date().getFullYear()} KEDEJ FITS. All rights reserved.</p>
      </div>
    </footer>
  );
}
