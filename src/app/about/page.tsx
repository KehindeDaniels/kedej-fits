import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { OrganizationJsonLd } from "@/lib/seo/organization";
import Image from "next/image";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("about");

export default function AboutPage() {
  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <main className="flex flex-1 flex-col">
        <OrganizationJsonLd />
        <div className="relative">
          <Navigation overPhoto />
          <div className="relative flex h-[70vh] min-h-125 w-full items-end overflow-hidden bg-ink">
            <Image
              src="/images/hero/hero-scene.png"
              alt="KAYDEJ FITS — bespoke menswear, Lagos"
              fill
              preload
              sizes="100vw"
              className="object-cover object-[70%_center] opacity-90"
            />
            <h1 className="relative z-10 px-6 pb-16 font-display text-5xl leading-tight text-ink sm:text-6xl md:px-10 md:pb-20 md:text-7xl">
              About
              <br />
              KAYDEJ FITS
            </h1>
          </div>
        </div>

        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-10 px-6 py-20 sm:py-28 md:grid-cols-[1fr_2fr] md:px-10">
          <p className="text-xs tracking-[0.3em] text-ink/60">OUR STORY</p>
          <div className="flex flex-col gap-6 text-lg leading-relaxed text-ink/80">
            <p>
              KAYDEJ FITS was founded in Lagos in 2020, out of a simple
              conviction: that Nigerian menswear could be tailored with the
              same precision, restraint, and confidence as any fashion house
              in the world — without losing what makes it Nigerian.
            </p>
            <p>
              We work across three signature forms — Native, Suits, and
              Senator — each built to order, each fitted to the man wearing
              it rather than the rack he found it on. Every piece begins
              with fabric, and ends on your shoulders, not the other way
              around.
            </p>
            <p>
              This is not a collection you browse and forget. It&rsquo;s a
              wardrobe you commission, piece by piece, conversation by
              conversation.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-px bg-ink/10 sm:grid-cols-3">
          {[
            { label: "Founded", value: "2020" },
            { label: "Based in", value: "Lagos, Nigeria" },
            { label: "Made to", value: "Order, every piece" },
          ].map((item) => (
            <div key={item.label} data-reveal="fade" className="bg-ivory px-8 py-12 text-center">
              <p className="text-xs tracking-[0.25em] text-ink/60">
                {item.label.toUpperCase()}
              </p>
              <p className="mt-3 font-display text-2xl">{item.value}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
