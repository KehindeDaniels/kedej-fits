import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("journal");

const ARTICLES = [
  {
    title: "The Art of Fabric Selection",
    excerpt: "Quality begins with what you don't see.",
  },
  {
    title: "Modern African Menswear",
    excerpt: "Tradition evolving, style enduring.",
  },
  {
    title: "What to Expect at Your Fitting",
    excerpt: "A guide to your bespoke experience.",
  },
];

export default function JournalPage() {
  return (
    <div className="flex flex-1 flex-col bg-ivory text-ink">
      <div className="relative bg-ink">
        <Navigation />
        <div className="px-6 pt-32 pb-16 text-ivory sm:pt-40 sm:pb-20 md:px-10">
          <p className="mb-4 text-xs tracking-[0.3em] text-ivory/60">
            JOURNAL
          </p>
          <h1 className="max-w-xl font-display text-5xl leading-tight sm:text-6xl">
            Stories. Style. Substance.
          </h1>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-6 py-20 sm:grid-cols-3 sm:py-28 md:px-10">
        {ARTICLES.map((article) => (
          <article key={article.title} data-reveal="card">
            <div className="aspect-4/3 bg-taupe/20" />
            <h2 className="mt-5 font-display text-xl">{article.title}</h2>
            <p className="mt-2 text-sm text-ink/60">{article.excerpt}</p>
          </article>
        ))}
      </div>

      <Footer />
    </div>
  );
}
