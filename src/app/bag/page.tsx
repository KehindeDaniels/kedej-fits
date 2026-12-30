import type { Metadata } from "next";
import { BagView } from "@/components/bag/bag-view";
import { Footer } from "@/components/layout/footer";
import { Navigation } from "@/components/layout/navigation";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatTitle } from "@/lib/seo/text";

export const metadata: Metadata = buildMetadata({
  title: formatTitle("Your Bag"),
  description: "The pieces you have chosen, ready to order on WhatsApp.",
  path: "/bag",
  index: false,
  follow: true,
});

export default function BagPage() {
  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <main className="flex flex-1 flex-col">
        <div className="relative bg-ink">
          <Navigation />
          <div className="mx-auto w-full max-w-4xl px-6 pt-32 pb-16 text-ivory sm:px-10 sm:pt-40 sm:pb-20">
            <h1 className="font-display text-5xl leading-tight sm:text-6xl">Your Bag.</h1>
          </div>
        </div>
        <div className="mx-auto w-full max-w-4xl px-6 py-12 sm:px-10 md:py-16">
          <BagView />
        </div>
      </main>
      <Footer />
    </div>
  );
}
