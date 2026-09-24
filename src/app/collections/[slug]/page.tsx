import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { StyleCard } from "@/components/collection/style-card";
import { CATEGORIES, getCategory } from "@/lib/data/categories";
import { getStylesByCategory } from "@/lib/data/styles";

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  return {
    title: `${category.name} — KEDEJ FITS`,
    description: category.description,
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const styles = getStylesByCategory(slug);

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <div className="relative bg-ink">
        <Navigation />
        <div className="px-6 pt-32 pb-16 text-ivory sm:pt-40 sm:pb-20 md:px-10">
          <p className="mb-4 text-xs tracking-[0.3em] text-ivory/60">
            THE COLLECTION
          </p>
          <h1 className="max-w-2xl font-display text-5xl leading-tight sm:text-6xl md:text-7xl">
            {category.name}
          </h1>
          <p className="mt-5 max-w-md text-sm text-ivory/70">
            {category.description}
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:py-20 md:px-10">
        {styles.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {styles.map((style) => (
              <StyleCard key={style.id} style={style} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink/60">
            New designs for this collection are on the way.
          </p>
        )}
      </div>

      <Footer />
    </div>
  );
}
