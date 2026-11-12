import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navigation } from "@/components/layout/navigation";
import { RateCardTable } from "@/components/pricing/rate-card-table";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { getRateCard } from "@/lib/data/pricing";
import { getSiteSettings } from "@/lib/data/site-settings";
import { formatNaira, garmentsPrice, type RateCardItem } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo/metadata";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("pricing");

const NUMERALS = ["I", "II", "III"];

/** A worked example built only from the rate card: a three-piece suit, if both lines exist. */
function workedExample(items: RateCardItem[], tierId: "bronze" | "silver" | "gold") {
  const suit = items.find((i) => i.slug === "suit");
  const waistcoat = items.find((i) => i.slug === "waistcoat");
  if (!suit || !waistcoat) return undefined;
  const total = garmentsPrice([suit, waistcoat], tierId, "full");
  if (total == null) return undefined;
  return {
    lines: [
      { name: suit.name, amount: suit.prices.full[tierId]! },
      { name: waistcoat.name, amount: waistcoat.prices.full[tierId]! },
    ],
    total,
  };
}

export default async function PricingPage() {
  const [{ tiers, items }, { whatsappNumber }] = await Promise.all([
    getRateCard(),
    getSiteSettings(),
  ]);
  const featured = tiers.find((t) => t.featured) ?? tiers[1] ?? tiers[0];
  const example = featured ? workedExample(items, featured.id) : undefined;
  const suit = items.find((i) => i.slug === "suit");
  const askHref = buildWhatsAppUrl(
    "Hello KEDEJ FITS, I've seen your rate card and I'd like help choosing a piece and tier.",
    whatsappNumber,
  );

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      {/* Hero */}
      <div className="relative overflow-hidden bg-ink text-ivory">
        <Navigation />
        <div className="mx-auto grid w-full max-w-[1600px] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="relative z-10 px-6 pt-36 pb-20 sm:px-10 sm:pt-44 md:pb-28 xl:px-16">
            <p data-reveal="fade" className="text-[11px] tracking-[0.36em] text-gold">
              THE RATE CARD
            </p>
            <h1
              data-reveal="heading"
              className="mt-6 max-w-[14ch] font-display text-[clamp(3rem,7vw,5.75rem)] leading-[0.95] tracking-[-0.01em]"
            >
              One Garment. Three Ways to Make It.
            </h1>
            <p
              data-reveal="fade"
              className="mt-8 max-w-[46ch] text-[15px] leading-relaxed text-ivory/70 sm:text-base"
            >
              Every KEDEJ FITS piece is made to order in one of three tiers. The price of each is
              published here, garment by garment — so you know exactly what you&rsquo;re choosing
              before the conversation starts.
            </p>
            <div data-reveal="fade" className="mt-12 flex flex-wrap gap-x-10 gap-y-6 border-t border-ivory/15 pt-8">
              {[
                { value: String(tiers.length || 3), label: "Tiers of craft" },
                { value: String(items.length || "—"), label: "Garments priced" },
                { value: "Made", label: "To order, every piece" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-[2rem] leading-none">{stat.value}</p>
                  <p className="mt-2 text-[10px] tracking-[0.3em] text-ivory/55">
                    {stat.label.toUpperCase()}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative hidden min-h-[640px] md:block">
            <Image
              src="/images/hero/model-agbada-sitting.png"
              alt="A man seated in a brown embroidered Agbada and matching fila"
              fill
              priority
              sizes="45vw"
              className="object-cover object-[50%_8%]"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-r from-ink via-ink/30 to-transparent"
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
          </div>
        </div>
      </div>

      {/* Tiers */}
      {tiers.length > 0 && (
        <section
          id="tiers"
          aria-labelledby="tiers-heading"
          className="mx-auto w-full max-w-[1600px] scroll-mt-10 px-6 py-24 sm:px-10 md:py-32 xl:px-16"
        >
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:items-end">
            <h2
              id="tiers-heading"
              data-reveal="heading"
              className="font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.98]"
            >
              Three Tiers of Craft
            </h2>
            <p data-reveal="fade" className="max-w-[52ch] text-[15px] leading-relaxed text-ink/65">
              The cut is yours in every tier. Each is priced openly, garment by garment, so you
              can choose the one that suits the occasion — and see exactly what it costs.
            </p>
          </div>

          <ul className="mt-16 grid gap-px bg-ink/10 md:grid-cols-3">
            {tiers.map((t, i) => {
              const dark = t.featured;
              const suitPrice = suit?.prices.full[t.id];
              return (
                <li
                  key={t.id}
                  data-reveal="fade"
                  className={`relative flex flex-col px-8 py-12 sm:px-10 sm:py-14 ${
                    dark ? "bg-ink text-ivory" : "bg-ivory"
                  }`}
                >
                  {dark && (
                    <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gold" />
                  )}
                  <div className="flex items-baseline justify-between gap-4">
                    <span className={`font-display text-xl ${dark ? "text-gold" : "text-ink/35"}`}>
                      {NUMERALS[i] ?? i + 1}
                    </span>
                    {t.featured && (
                      <span className="text-[9px] tracking-[0.32em] text-gold">
                        OUR RECOMMENDATION
                      </span>
                    )}
                  </div>
                  <h3 className="mt-10 font-display text-[2.75rem] leading-none">{t.name}</h3>
                  {t.tagline && (
                    <p className={`mt-3 text-[13px] tracking-[0.06em] ${dark ? "text-ivory/65" : "text-ink/55"}`}>
                      {t.tagline}
                    </p>
                  )}
                  {t.description && (
                    <p className={`mt-6 text-[15px] leading-relaxed ${dark ? "text-ivory/75" : "text-ink/70"}`}>
                      {t.description}
                    </p>
                  )}
                  {t.inclusions.length > 0 && (
                    <ul className="mt-6 flex flex-col gap-2.5">
                      {t.inclusions.map((item) => (
                        <li key={item} className="flex gap-3 text-[14px]">
                          <Check
                            className={`mt-0.5 size-4 shrink-0 ${dark ? "text-gold" : "text-brown"}`}
                            strokeWidth={1.25}
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                  {suit && suitPrice != null && (
                    <p
                      className={`mt-auto flex items-baseline justify-between gap-4 border-t pt-6 ${
                        t.description || t.inclusions.length ? "" : "mt-12"
                      } ${dark ? "border-ivory/15" : "border-ink/10"}`}
                    >
                      <span className={`text-[11px] tracking-[0.24em] ${dark ? "text-ivory/55" : "text-ink/50"}`}>
                        A {suit.name.toUpperCase()}
                      </span>
                      <span className="font-display text-[1.5rem] tabular-nums">
                        {formatNaira(suitPrice)}
                      </span>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Rate card */}
      <section
        id="rate-card"
        aria-labelledby="rate-card-heading"
        className="border-t border-ink/10 bg-[#efeae1]"
      >
        <div className="mx-auto w-full max-w-[1200px] px-6 py-24 sm:px-10 md:py-32">
          <p data-reveal="fade" className="text-[11px] tracking-[0.34em] text-ink/55">
            GARMENT BY GARMENT
          </p>
          <h2
            id="rate-card-heading"
            data-reveal="heading"
            className="mt-5 font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.98]"
          >
            The Full Rate Card
          </h2>
          <div className="mt-12">
            {items.length > 0 && tiers.length > 0 ? (
              <RateCardTable tiers={tiers} items={items} />
            ) : (
              <p className="max-w-[50ch] text-[15px] leading-relaxed text-ink/65">
                Our rate card is being updated. Message us on WhatsApp and we&rsquo;ll send current
                prices for the piece you have in mind.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* How a price is built */}
      <section aria-labelledby="built-heading" className="bg-brown text-ivory">
        <div className="mx-auto grid w-full max-w-[1600px] gap-16 px-6 py-24 sm:px-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:py-32 xl:px-16">
          <div>
            <p data-reveal="fade" className="text-[11px] tracking-[0.34em] text-gold">
              NO GUESSWORK
            </p>
            <h2
              id="built-heading"
              data-reveal="heading"
              className="mt-5 font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.98]"
            >
              How Your Price Is Built
            </h2>
            <ol className="mt-12 flex flex-col">
              {[
                ["The garment", "Each piece is made of rate-card garments — a three-piece suit is a suit and a waistcoat."],
                ["The tier", "Bronze, Silver or Gold — the tier you choose sets the price of every garment in the piece."],
                ["What you add", "Extra pieces to complete the look are priced the same way, and shown before you commit."],
              ].map(([title, copy], i) => (
                <li
                  key={title}
                  data-reveal="fade"
                  className="grid grid-cols-[3rem_1fr] gap-4 border-t border-ivory/15 py-7"
                >
                  <span className="font-display text-xl text-gold">0{i + 1}</span>
                  <span>
                    <span className="block font-display text-[1.5rem] leading-tight">{title}</span>
                    <span className="mt-2 block text-[14px] leading-relaxed text-ivory/65">{copy}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {example && featured && (
            <figure
              data-reveal="fade"
              className="self-center border border-ivory/15 bg-ink/40 p-8 sm:p-12"
            >
              <figcaption className="text-[11px] tracking-[0.3em] text-ivory/55">
                EXAMPLE · A THREE-PIECE SUIT IN {featured.name.toUpperCase()}
              </figcaption>
              <ul className="mt-8 flex flex-col gap-4">
                {example.lines.map((line) => (
                  <li key={line.name} className="flex items-baseline justify-between gap-6">
                    <span className="text-[15px] text-ivory/80">{line.name}</span>
                    <span className="tabular-nums">{formatNaira(line.amount)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex items-baseline justify-between gap-6 border-t border-gold/60 pt-6">
                <span className="text-[11px] tracking-[0.3em] text-gold">YOUR PRICE</span>
                <span className="font-display text-[clamp(2.25rem,4vw,3rem)] leading-none tabular-nums">
                  {formatNaira(example.total)}
                </span>
              </div>
              <p className="mt-8 text-[13px] leading-relaxed text-ivory/60">
                The same total appears on the product page as you choose, and travels with your
                WhatsApp message — nothing to re-explain.
              </p>
            </figure>
          )}
        </div>
      </section>

      {/* Service */}
      <section
        aria-labelledby="service-heading"
        className="mx-auto w-full max-w-[1600px] px-6 py-24 sm:px-10 md:py-32 xl:px-16"
      >
        <h2
          id="service-heading"
          data-reveal="heading"
          className="max-w-[18ch] font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.98]"
        >
          Our Cloth, or Yours
        </h2>
        <div className="mt-14 grid gap-px bg-ink/10 md:grid-cols-2">
          {[
            {
              title: "Complete outfit",
              copy: "We source the fabric and tailor it to your measure. One price covers cloth and craft — the simplest way to order.",
            },
            {
              title: "Sewing only",
              copy: "Already have the fabric — an aso-ebi for an occasion, or a cloth you love? Bring it, and pay only for the tailoring at your chosen tier.",
            },
          ].map((s) => (
            <div key={s.title} data-reveal="fade" className="bg-ivory py-10 md:px-10 md:first:pl-0">
              <h3 className="font-display text-[1.9rem] leading-tight">{s.title}</h3>
              <p className="mt-4 max-w-[48ch] text-[15px] leading-relaxed text-ink/65">{s.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ink px-6 py-24 text-center text-ivory sm:px-10 md:py-28">
        <h2 data-reveal="heading" className="mx-auto max-w-[20ch] font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.02]">
          Find Your Piece. Choose Your Tier.
        </h2>
        <div data-reveal="fade" className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/collections"
            className="group inline-flex min-h-13 items-center gap-3 bg-ivory px-8 text-[11px] tracking-[0.26em] text-ink transition-opacity duration-300 hover:opacity-85"
          >
            EXPLORE THE COLLECTIONS
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.25} />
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

      <Footer />
    </div>
  );
}
