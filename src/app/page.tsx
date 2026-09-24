import { CinematicHero } from "@/components/hero/cinematic-hero";
import { CraftStory } from "@/components/craft/craft-story";
import { SignatureCollection } from "@/components/collection/signature-collection";
import { BespokeCTA } from "@/components/bespoke/bespoke-cta";
import { WhatsAppCTA } from "@/components/whatsapp/whatsapp-cta";
import { Footer } from "@/components/layout/footer";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <CinematicHero />
      <CraftStory />
      <SignatureCollection />
      <BespokeCTA />
      <WhatsAppCTA />
      <Footer />
    </div>
  );
}
