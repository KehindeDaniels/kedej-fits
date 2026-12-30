import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { OrganizationJsonLd } from "@/lib/seo/organization";
import { AtSign, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { getSiteSettings } from "@/lib/data/site-settings";
import { formatWhatsAppNumber, instagramUrl, tiktokUrl } from "@/lib/site-settings";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("contact");

/** Every row comes from /admin/settings; empty ones are left out. */
export default async function ContactPage() {
  const settings = await getSiteSettings();
  const rows = [
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: formatWhatsAppNumber(settings.whatsappNumber),
      href: buildWhatsAppUrl(
        "Hello, I'd like to know more about KEDEJ FITS.",
        settings.whatsappNumber,
      ),
    },
    settings.phone && {
      icon: Phone,
      label: "Phone",
      value: settings.phone,
      href: `tel:${settings.phone.replace(/[^\d+]/g, "")}`,
    },
    settings.email && {
      icon: Mail,
      label: "Email",
      value: settings.email,
      href: `mailto:${settings.email}`,
    },
    settings.instagram && {
      icon: AtSign,
      label: "Instagram",
      value: `@${settings.instagram.replace(/^@/, "")}`,
      href: instagramUrl(settings.instagram),
    },
    settings.tiktok && {
      icon: AtSign,
      label: "TikTok",
      value: `@${settings.tiktok.replace(/^@/, "")}`,
      href: tiktokUrl(settings.tiktok),
    },
    settings.studioAddress && {
      icon: MapPin,
      label: "Studio",
      value: settings.studioAddress,
      href: undefined,
    },
  ].filter((row) => Boolean(row)) as {
    icon: typeof Mail;
    label: string;
    value: string;
    href?: string;
  }[];

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <main className="flex flex-1 flex-col">
        <OrganizationJsonLd />
        <div className="relative bg-ink">
          <Navigation />
          <div className="px-6 pt-32 pb-16 text-ivory sm:pt-40 sm:pb-20 md:px-10">
            <p className="mb-4 text-xs tracking-[0.3em] text-ivory/60">
              GET IN TOUCH
            </p>
            <h1 className="max-w-xl font-display text-5xl leading-tight sm:text-6xl">
              Let&rsquo;s Talk Tailoring.
            </h1>
          </div>
        </div>

        <div className="mx-auto w-full max-w-2xl px-6 py-16 sm:py-20 md:px-10">
          <dl className="divide-y divide-ink/10 border-y border-ink/10">
            {rows.map((row) => {
              const Icon = row.icon;
              return (
              <div key={row.label} className="relative flex items-center gap-4 py-6">
                <Icon aria-hidden className="size-5 text-ink/60" strokeWidth={1.5} />
                <div>
                  <dt className="text-xs tracking-[0.2em] text-ink/70">{row.label.toUpperCase()}</dt>
                  <dd className="mt-1 text-lg">
                    {row.href ? (
                      <a
                        href={row.href}
                        {...(row.href.startsWith("http") && {
                          target: "_blank",
                          rel: "noopener noreferrer",
                        })}
                        // The whole row is the target, not just the words.
                        className="transition-opacity after:absolute after:inset-0 hover:opacity-70"
                      >
                        {row.value}
                      </a>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              </div>
            );
          })}
          </dl>
        </div>
      </main>
      <Footer />
    </div>
  );
}
