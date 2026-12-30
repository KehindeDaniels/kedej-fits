import Link from "next/link";
import { getSiteSettings } from "@/lib/data/site-settings";
import { instagramUrl, tiktokUrl } from "@/lib/site-settings";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const FOOTER_LINKS = [
  { label: "Collections", href: "/collections" },
  { label: "Search", href: "/search" },
  { label: "Our Craft", href: "/#craft" },
  { label: "Pricing", href: "/pricing" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export async function Footer() {
  const settings = await getSiteSettings();
  const social = [
    { label: "WhatsApp", href: buildWhatsAppUrl("Hello KAYDEJ FITS", settings.whatsappNumber) },
    { label: "Instagram", href: instagramUrl(settings.instagram) },
    { label: "TikTok", href: tiktokUrl(settings.tiktok) },
  ].filter((s) => s.href);

  return (
    <footer className="bg-ink px-6 py-14 text-ivory sm:px-10 xl:px-16">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-10 border-b border-ivory/15 pb-10 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-display text-2xl tracking-[0.18em]">KAYDEJ FITS</span>
          <span className="text-[11px] tracking-[0.35em] text-ivory/60">BESPOKE MENSWEAR</span>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 font-display text-sm">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hit-area text-ivory/80 transition-colors hover:text-ivory">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs tracking-[0.2em]">
          {social.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hit-area text-ivory/80 transition-colors hover:text-ivory"
            >
              {s.label.toUpperCase()}
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-[1600px] flex-col gap-2 pt-6 text-[11px] tracking-[0.15em] text-ivory/60 md:flex-row md:items-center md:justify-between">
        <p>{settings.locationLine.toUpperCase()}</p>
        <p>© {new Date().getFullYear()} KAYDEJ FITS. All rights reserved.</p>
      </div>
    </footer>
  );
}
