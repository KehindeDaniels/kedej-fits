import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { getSiteSettings } from "@/lib/data/site-settings";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

/** Closing conversion band for the collection pages: book a fitting, or talk now. */
export async function CreateLookCTA({
  noun = "Next Look",
  message = "Hello KAYDEJ FITS, I'd like to talk about a bespoke piece.",
}: {
  /** Completes "Let's Create Your …" */
  noun?: string;
  message?: string;
}) {
  const { whatsappNumber } = await getSiteSettings();
  return (
    <section className="relative isolate overflow-hidden bg-[#0c0a08] text-ivory">
      <Image
        src="/images/collections/suits/backdrop.webp"
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover opacity-70"
      />
      <div className="absolute inset-y-0 right-0 -z-10 hidden w-[46%] md:block">
        <Image
          src="/images/collections/suits/garment.webp"
          alt=""
          fill
          sizes="46vw"
          className="object-contain object-bottom pt-12"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0c0a08] via-[#0c0a08]/80 to-transparent" />

      <div className="mx-auto max-w-[1600px] px-6 py-24 sm:px-10 md:py-32 xl:px-16">
        <p className="text-[11px] tracking-[0.34em] text-ivory/65">
          A BESPOKE EXPERIENCE
        </p>
        <h2 className="mt-5 font-display text-[clamp(2.6rem,10vw,3.5rem)] leading-[0.98] tracking-[-0.01em] md:text-[clamp(3.25rem,5vw,4.75rem)]">
          Let&rsquo;s Create
          <br />
          Your {noun}.
        </h2>
        <p className="mt-6 max-w-[34ch] font-display text-[1.1rem] leading-snug text-ivory/75 md:text-[1.25rem]">
          Book a fitting or start a conversation on WhatsApp. Our team is
          ready to bring your vision to life.
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:gap-4">
          <Link
            href="/bespoke"
            className="group inline-flex min-h-13 items-center justify-center gap-3 bg-gold px-8 text-[11px] tracking-[0.28em] text-ink transition-colors duration-300 hover:bg-[#c29f68] focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            BOOK A FITTING
            <ArrowRight
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.25}
            />
          </Link>
          <a
            href={buildWhatsAppUrl(message, whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-13 items-center justify-center gap-3 border border-ivory/40 px-8 text-[11px] tracking-[0.28em] transition-colors duration-300 hover:border-ivory hover:bg-ivory hover:text-ink focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ivory"
          >
            <WhatsAppGlyph className="size-4" />
            CHAT ON WHATSAPP
          </a>
        </div>
      </div>
    </section>
  );
}
