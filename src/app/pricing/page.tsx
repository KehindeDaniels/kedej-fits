import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navigation } from "@/components/layout/navigation";
import { PricingExplorer } from "@/components/pricing/pricing-explorer";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { formatProductPrice, getCollections, getExplorerProducts, productHref } from "@/lib/data/catalogue";
import { getRateCard } from "@/lib/data/pricing";
import { getSiteSettings } from "@/lib/data/site-settings";
import { buildExplorerData } from "@/lib/pricing-explorer";
import { pageMetadata } from "@/lib/seo/metadata";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("pricing");

/**
 * Explore Pricing — a guided route from the rate card to the catalogue:
 * choose the garment, the service and the tier, and see the real pieces that
 * match, each at its own price. See lib/pricing-explorer.ts for the rules.
 */
export default async function PricingPage() {
  const [{ tiers, items }, { products, truncated }, collections, { whatsappNumber }] = await Promise.all([
    getRateCard(),
    getExplorerProducts(),
    getCollections(),
    getSiteSettings(),
  ]);
  const data = buildExplorerData({
    tiers,
    items,
    products,
    collections,
    priceLabel: formatProductPrice,
    href: productHref,
    truncated,
  });
  const askHref = buildWhatsAppUrl(
    "Hello KAYDEJ FITS, I've been exploring your pricing and I'd like help choosing a piece and tier.",
    whatsappNumber,
  );

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <main className="flex flex-1 flex-col">
        <div className="relative overflow-hidden bg-ink text-ivory">
          <Navigation />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] md:block">
            <Image
              src="/images/hero/model-agbada-sitting.png"
              alt=""
              fill
              preload
              sizes="46vw"
              className="object-cover object-[50%_10%] opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/55 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink to-transparent" />
          </div>
          <div className="relative mx-auto w-full max-w-[1600px] px-6 pt-44 pb-16 sm:px-10 sm:pt-48 md:pb-24 xl:px-16">
            <p data-reveal="fade" className="text-[11px] tracking-[0.36em] text-gold">
              THE BESPOKE COLLECTION
            </p>
            <h1
              data-reveal="heading"
              className="mt-6 font-display text-[clamp(3.25rem,8vw,6.5rem)] leading-[0.92] tracking-[-0.01em]"
            >
              Crafted for You.
            </h1>
            <p
              data-reveal="fade"
              className="mt-7 max-w-[44ch] text-[15px] leading-relaxed text-ivory/70 sm:text-base"
            >
              Explore our tailoring experiences and discover your perfect fit. Choose a garment, how
              you&rsquo;d like it made and a tier of craft — then see the designs that match, each at
              its own price.
            </p>
            <ol
              data-reveal="fade"
              className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-[11px] tracking-[0.28em] text-ivory/60"
            >
              {["GARMENT", "SERVICE", "TIER", "YOUR FIT"].map((step, i) => (
                <li key={step} className="flex items-center gap-3">
                  <span className="text-gold tabular-nums">0{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {data.categories.length > 0 ? (
          <PricingExplorer data={data} />
        ) : (
          <section className="bg-ink px-6 pb-24 text-ivory sm:px-10 xl:px-16">
            <div className="mx-auto max-w-[1600px] border-t border-ivory/10 pt-14">
              <p className="max-w-[50ch] text-[15px] leading-relaxed text-ivory/70">
                Our pricing is being updated. Message us on WhatsApp and we&rsquo;ll send current
                prices for the piece you have in mind, or browse the collections.
              </p>
            </div>
          </section>
        )}

        <section className="bg-ink px-6 py-24 text-center text-ivory sm:px-10 md:py-28">
          <h2
            data-reveal="heading"
            className="mx-auto max-w-[20ch] font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.02]"
          >
            Still Deciding? Let&rsquo;s Choose Together.
          </h2>
          <div data-reveal="fade" className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href="/collections"
              className="group inline-flex min-h-13 items-center gap-3 bg-ivory px-8 text-[11px] tracking-[0.26em] text-ink transition-opacity duration-300 hover:opacity-85"
            >
              EXPLORE THE COLLECTIONS
              <ArrowRight
                className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.25}
              />
            </Link>
            <a
              href={askHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-13 items-center gap-3 border border-ivory/30 px-8 text-[11px] tracking-[0.26em] transition-colors duration-300 hover:border-ivory"
            >
              <WhatsAppGlyph className="size-4 text-[#25D366]" />
              HELP ME CHOOSE
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
