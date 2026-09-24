import type { Metadata } from "next";
import { MessageCircle, AtSign, Mail, MapPin } from "lucide-react";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { WHATSAPP_NUMBER, buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact — KEDEJ FITS",
  description: "Get in touch with KEDEJ FITS — Lagos, Nigeria.",
};

const CONTACT_ROWS = [
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Chat with our team",
    href: buildWhatsAppUrl(
      "Hello, I'd like to know more about KEDEJ FITS.",
      WHATSAPP_NUMBER,
    ),
  },
  {
    icon: Mail,
    label: "Email",
    value: "hello@kedejfits.com",
    href: "mailto:hello@kedejfits.com",
  },
  {
    icon: AtSign,
    label: "Instagram",
    value: "@kedejfits",
    href: "#",
  },
  {
    icon: MapPin,
    label: "Studio",
    value: "Lagos, Nigeria — by appointment",
    href: undefined,
  },
];

export default function ContactPage() {
  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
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
          {CONTACT_ROWS.map((row) => {
            const Icon = row.icon;
            const content = (
              <span className="flex items-center gap-4 py-6">
                <Icon className="size-5 text-ink/50" strokeWidth={1.5} />
                <span>
                  <dt className="text-xs tracking-[0.2em] text-ink/50">
                    {row.label.toUpperCase()}
                  </dt>
                  <dd className="mt-1 text-lg">{row.value}</dd>
                </span>
              </span>
            );

            return row.href ? (
              <a
                key={row.label}
                href={row.href}
                target={row.href.startsWith("http") ? "_blank" : undefined}
                rel={
                  row.href.startsWith("http")
                    ? "noopener noreferrer"
                    : undefined
                }
                className="block transition-opacity hover:opacity-70"
              >
                {content}
              </a>
            ) : (
              <div key={row.label}>{content}</div>
            );
          })}
        </dl>
      </div>

      <Footer />
    </div>
  );
}
