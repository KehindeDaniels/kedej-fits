import type { Metadata } from "next";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { CollectionHero } from "@/components/collection/collection-hero";
import { CreateLookCTA } from "@/components/collection/create-look-cta";
import { Testimonials } from "@/components/stories/testimonials";
import { getProducts } from "@/lib/data/catalogue";
import { getApprovedStories } from "@/lib/data/stories";

export const metadata: Metadata = {
  title: "Testimonials — KEDEJ FITS",
  description:
    "Real clients, real moments — see KEDEJ FITS bespoke menswear as our clients wear it, and share your own experience.",
};

export default async function TestimonialsPage() {
  const [stories, products] = await Promise.all([getApprovedStories(), getProducts()]);
  const cover = stories[0]?.media[0];

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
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
        backdrop={stories[0]?.product?.collection.backdrop ?? "/images/collections/native/backdrop.webp"}
        below={
          <p className="mt-8 text-[10px] tracking-[0.34em] text-ivory/55">
            EVERY PIECE MADE TO MEASURE
          </p>
        }
      />

      <Testimonials
        variant="page"
        stories={stories}
        pieces={products.map((p) => p.name)}
      />

      <CreateLookCTA />
      <Footer />
    </div>
  );
}
