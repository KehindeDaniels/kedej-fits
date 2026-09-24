import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Temporary imagery: each card crops the same flattened hero plate
 * (docs/assets) rather than a dedicated per-style photo — we don't have
 * isolated shots per category yet. Swap `image`/`objectPosition` for real
 * per-style photography before ship; see PRODUCT.md "Evidence on Hand".
 */
const CATEGORIES = [
  {
    name: "Native",
    slug: "native",
    objectPosition: "22% 30%",
  },
  {
    name: "Suits",
    slug: "suits",
    objectPosition: "62% 20%",
  },
  {
    name: "Senator",
    slug: "senator",
    objectPosition: "88% 20%",
  },
] as const;

export function SignatureCollection() {
  return (
    <section id="collection" className="bg-white px-6 py-24 sm:py-32 md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-4 text-xs tracking-[0.3em] text-ink/50">
              THE COLLECTION
            </p>
            <h2 className="max-w-md font-display text-4xl leading-tight sm:text-5xl">
              Three Icons.
              <br />
              Endless Possibilities.
            </h2>
            <p className="mt-5 max-w-sm text-sm text-ink/60">
              Explore our latest designs or create something uniquely yours.
              Each piece is a statement.
            </p>
          </div>

          <Link
            href="/collections"
            className="flex items-center gap-2 text-xs tracking-[0.2em] text-ink transition-opacity hover:opacity-60"
          >
            VIEW ALL COLLECTIONS
            <ArrowRight className="size-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 md:mt-16 lg:grid-cols-3">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/collections/${category.slug}`}
              className="group block"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-taupe/20">
                <Image
                  src="/images/hero/hero-scene.png"
                  alt={`${category.name} — signature collection`}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  style={{ objectPosition: category.objectPosition }}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <div>
                  <h3 className="font-display text-xl">{category.name}</h3>
                </div>
                <span className="text-xs tracking-[0.15em] text-ink/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  EXPLORE DESIGNS →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
