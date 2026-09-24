import { MessageCircle } from "lucide-react";

/**
 * Number is a placeholder — real WhatsApp business number is still pending
 * (see PRODUCT.md "Capabilities and Constraints"). Message text and the
 * enquiry-save-before-redirect flow (brief §41–§42) land once the
 * configurator and Supabase enquiry table exist; this is the static entry
 * point for that flow, not the flow itself.
 */
const WHATSAPP_NUMBER = "0000000000";

export function WhatsAppCTA() {
  return (
    <section className="bg-ink px-6 py-24 text-center text-ivory sm:py-32 md:px-10">
      <div className="mx-auto max-w-xl">
        <p className="mb-4 text-xs tracking-[0.3em] text-ivory/50">
          LET&rsquo;S MAKE IT
        </p>
        <h2 className="font-display text-4xl leading-tight sm:text-5xl">
          Ready to Make It Yours?
        </h2>
        <p className="mt-5 text-sm text-ivory/70">
          Start a conversation with our team on WhatsApp — tell us the
          style, the fabric, the fit, and we&rsquo;ll take it from there.
        </p>

        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          className="mt-9 inline-flex items-center gap-3 bg-ivory px-7 py-4 text-xs tracking-[0.2em] text-ink transition-opacity hover:opacity-85"
        >
          <MessageCircle className="size-4" strokeWidth={1.5} />
          CHAT ON WHATSAPP
        </a>
      </div>
    </section>
  );
}
