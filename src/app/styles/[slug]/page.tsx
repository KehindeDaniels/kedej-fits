import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { StyleConfigurator } from "@/components/style/style-configurator";
import { STYLES, getStyleBySlug } from "@/lib/data/styles";
import { getCategory } from "@/lib/data/categories";

export function generateStaticParams() {
  return STYLES.map((style) => ({ slug: style.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const style = getStyleBySlug(slug);
  if (!style) return {};
  return {
    title: `${style.name} — KEDEJ FITS`,
    description: style.description,
  };
}

export default async function StyleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const style = getStyleBySlug(slug);
  if (!style) notFound();

  const category = getCategory(style.category);

  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <div className="relative">
        <Navigation overPhoto />
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div className="relative aspect-4/5 lg:aspect-auto">
            <Image
              src={style.image.url}
              alt={style.image.alt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              style={{ objectPosition: style.image.objectPosition ?? "center" }}
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-center px-6 py-16 sm:px-10 lg:px-16 lg:py-24">
            {category ? (
              <p className="mb-4 text-xs tracking-[0.3em] text-ink/50">
                {category.name.toUpperCase()}
              </p>
            ) : null}
            <h1 className="font-display text-4xl leading-tight sm:text-5xl">
              {style.name}
            </h1>
            <p className="mt-5 max-w-md text-sm text-ink/70">
              {style.description}
            </p>
            <p className="mt-4 text-xs tracking-[0.15em] text-ink/50">
              {style.price
                ? `FROM ₦${style.price.toLocaleString("en-NG")}`
                : "ENQUIRE FOR PRICING"}
            </p>

            <div className="mt-10 border-t border-ink/10 pt-10">
              <StyleConfigurator style={style} />
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
