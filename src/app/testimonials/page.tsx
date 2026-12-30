import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { CollectionHero } from "@/components/collection/collection-hero";
import { CreateLookCTA } from "@/components/collection/create-look-cta";
import { Testimonials } from "@/components/stories/testimonials";
import { getPieceNames } from "@/lib/data/catalogue";
import { getApprovedStories } from "@/lib/data/stories";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("testimonials");

export default async function TestimonialsPage() {
  const [stories, pieces] = await Promise.all([getApprovedStories(), getPieceNames()]);
  const cover = stories[0]?.media[0];

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <main className="flex flex-1 flex-col">
        <Navigation overPhoto />

        <CollectionHero
          eyebrow="TESTIMONIALS"
          title={
            <>
              What Our
              <br />
              Clients Say.
            </>
          }
          intro="Real clients, real moments. See our pieces the way they're meant to be seen — worn, celebrated and lived in."
          image={
            cover ?? {
              url: "/images/hero/model-agbada-sitting.png",
              alt: "A man seated in a brown embroidered Agbada and fila",
              position: "50% 0%",
            }
          }
          backdrop={stories[0]?.backdrop ?? "/images/collections/native/backdrop.webp"}
          below={
            <p className="mt-8 text-[11px] tracking-[0.34em] text-ivory/55">
              EVERY PIECE MADE TO MEASURE
            </p>
          }
        />

        <Testimonials
          variant="page"
          stories={stories}
          pieces={pieces}
        />

        <CreateLookCTA />
      </main>
      <Footer />
    </div>
  );
}
