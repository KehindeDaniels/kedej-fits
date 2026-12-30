import type { Metadata } from "next";
import { CinematicHero } from "@/components/hero/cinematic-hero";
import { CollectionCraftSection } from "@/components/craft/collection-craft-section";
import { FeaturedCollections } from "@/components/collection/featured-collections";
import { FeaturedPieces } from "@/components/collection/featured-pieces";
import { Testimonials } from "@/components/stories/testimonials";
import { BespokeCTA } from "@/components/bespoke/bespoke-cta";
import { WhatsAppCTA } from "@/components/whatsapp/whatsapp-cta";
import { Footer } from "@/components/layout/footer";
import {
  getCollections,
  getFeaturedCollections,
  getFeaturedProducts,
  getPieceNames,
} from "@/lib/data/catalogue";
import { getApprovedStories } from "@/lib/data/stories";
import { pageMetadata } from "@/lib/seo/metadata";
import { OrganizationJsonLd } from "@/lib/seo/organization";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("home");

export default async function Home() {
  const [featuredCollections, allCollections, featuredProducts, pieceNames, stories] =
    await Promise.all([
      getFeaturedCollections(),
      getCollections(),
      getFeaturedProducts(),
      getPieceNames(),
      getApprovedStories({ limit: 6 }),
    ]);

  return (
    <div className="flex flex-1 flex-col">
      <main className="flex flex-1 flex-col">
        <OrganizationJsonLd />
        <CinematicHero />
        <CollectionCraftSection />
        <FeaturedCollections
          collections={featuredCollections}
          totalCount={allCollections.length}
        />
        <FeaturedPieces products={featuredProducts} />
        <Testimonials stories={stories} pieces={pieceNames} />
        <BespokeCTA />
        <WhatsAppCTA />
      </main>
      <Footer />
    </div>
  );
}
