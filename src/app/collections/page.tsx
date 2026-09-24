import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { CATEGORIES } from "@/lib/data/categories";

export const metadata: Metadata = {
  title: "Collections — KEDEJ FITS",
  description:
    "Explore the KEDEJ FITS collection — Native, Suits, and Senator, tailored and made to order.",
};

export default function CollectionsPage() {
  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <div className="relative bg-ink">
        <Navigation />
        <div className="px-6 pt-32 pb-16 text-ivory sm:pt-40 sm:pb-20 md:px-10">
          <p className="mb-4 text-xs tracking-[0.3em] text-ivory/60">
            THE COLLECTION
          </p>
          <h1 className="max-w-2xl font-display text-5xl leading-tight sm:text-6xl md:text-7xl">
            Three Icons. Endless Possibilities.
          </h1>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-px bg-ink/10 px-6 py-6 sm:grid-cols-3 md:px-10">
        {CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            href={`/collections/${category.slug}`}
            className="group relative flex aspect-4/5 flex-col justify-end overflow-hidden bg-ink p-6"
          >
            <Image
              src="/images/hero/hero-scene.png"
              alt={category.name}
              fill
              sizes="(min-width: 640px) 33vw, 100vw"
              style={{
                objectPosition:
                  category.slug === "native"
                    ? "22% 30%"
                    : category.slug === "suits"
                      ? "62% 20%"
                      : "88% 20%",
              }}
              className="object-cover opacity-70 transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div className="relative z-10 text-ivory">
              <h2 className="font-display text-3xl">{category.name}</h2>
              <p className="mt-2 max-w-xs text-sm text-ivory/70">
                {category.description}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <Footer />
    </div>
  );
}
