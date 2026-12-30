import { MessageCircle } from "lucide-react";
import { getSiteSettings } from "@/lib/data/site-settings";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

/**
 * Message text and the enquiry-save-before-redirect flow (brief §41–§42)
 * land once the configurator and Supabase enquiry table exist; this is the
 * static entry point for that flow, not the flow itself.
 */

export async function WhatsAppCTA() {
  const { whatsappNumber } = await getSiteSettings();
  return (
    <section className="bg-ink px-6 py-24 text-center text-ivory sm:py-32 md:px-10">
      <div className="mx-auto max-w-xl">
        <p data-reveal="fade" className="mb-4 text-[11px] tracking-[0.3em] text-ivory/60">
          LET&rsquo;S MAKE IT
        </p>
        <h2 data-reveal="heading" className="font-display text-4xl leading-tight sm:text-5xl">
          Ready to Make It Yours?
        </h2>
        <p data-reveal="fade" className="mx-auto mt-5 max-w-[38ch] font-display text-[1.1rem] leading-snug md:text-[1.3rem] text-ivory/70">
          Start a conversation with our team on WhatsApp — tell us the
          style, the fabric, the fit, and we&rsquo;ll take it from there.
        </p>

        <a
          href={buildWhatsAppUrl("Hello KAYDEJ FITS, I'd like to talk about a piece.", whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          data-reveal="fade"
          className="mt-9 inline-flex min-h-12 items-center gap-3 bg-ivory px-7 py-4 text-xs tracking-[0.2em] text-ink transition-opacity hover:opacity-85"
        >
          <MessageCircle className="size-4" strokeWidth={1.5} />
          CHAT ON WHATSAPP
        </a>
      </div>
    </section>
  );
}
