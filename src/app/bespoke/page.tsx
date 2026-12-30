import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { MessageCircle } from "lucide-react";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { getSiteSettings } from "@/lib/data/site-settings";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("bespoke");

const STEPS = [
  { step: "01", title: "Choose Your Fabric", copy: "Cotton, wool, or silk blend — sourced locally and globally." },
  { step: "02", title: "Choose Your Colour", copy: "From restrained neutrals to statement tone." },
  { step: "03", title: "Define Your Fit", copy: "Tailored, slim, or relaxed — built around how you actually wear it." },
  { step: "04", title: "Add Your Measurements", copy: "Shared once, on your terms, on WhatsApp." },
  { step: "05", title: "Tell Us What You Want", copy: "Occasion, notes, anything we should know before we start." },
  { step: "06", title: "Order via WhatsApp", copy: "One conversation, no account required." },
];

export default async function BespokePage() {
  const { whatsappNumber } = await getSiteSettings();
  const whatsAppHref = buildWhatsAppUrl(
    "Hello, I'd like to start a bespoke enquiry with KAYDEJ FITS.",
    whatsappNumber,
  );

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <main className="flex flex-1 flex-col">
        <div className="relative bg-brown">
          <Navigation />
          <div className="px-6 pt-32 pb-16 text-ivory sm:pt-40 sm:pb-20 md:px-10">
            <p className="mb-4 text-xs tracking-[0.3em] text-ivory/60">
              BESPOKE
            </p>
            <h1 className="max-w-xl font-display text-5xl leading-tight sm:text-6xl">
              You Are Not Buying a SKU.
              <br />
              You Are Commissioning a Garment.
            </h1>
          </div>
        </div>

        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-x-10 gap-y-12 px-6 py-20 sm:grid-cols-2 sm:py-28 md:px-10">
          {STEPS.map((item) => (
            <div key={item.step} data-reveal="fade" className="flex gap-5">
              <span className="font-display text-2xl text-ink/50">
                {item.step}
              </span>
              <div>
                <h2 className="font-display text-xl">{item.title}</h2>
                <p className="mt-2 text-sm text-ink/60">{item.copy}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-ink px-6 py-20 text-center text-ivory sm:py-24 md:px-10">
          <h2 data-reveal="heading" className="font-display text-3xl sm:text-4xl">
            Ready When You Are.
          </h2>
          <a
            href={whatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-3 bg-ivory px-7 py-4 text-xs tracking-[0.2em] text-ink transition-opacity hover:opacity-85"
          >
            <MessageCircle className="size-4" strokeWidth={1.5} />
            START YOUR ENQUIRY
          </a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
