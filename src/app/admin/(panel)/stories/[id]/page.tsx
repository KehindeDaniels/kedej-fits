import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin/dal";
import { getStoryForReview } from "@/lib/admin/stories";
import { getProducts } from "@/lib/data/catalogue";
import { ReviewForm } from "./review-form";

export default async function ReviewStoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [story, products] = await Promise.all([getStoryForReview(id), getProducts()]);
  if (!story) notFound();

  return (
    <>
      <Link
        href={`/admin/stories?status=${story.status}`}
        className="inline-flex items-center gap-2 text-[11px] tracking-[0.24em] text-ink/60 transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3.5" strokeWidth={1.25} />
        ALL STORIES
      </Link>
      <ReviewForm
        story={story}
        products={products.map((p) => ({
          id: p.id,
          label: `${p.name} — ${p.collection.name}`,
          name: p.name,
        }))}
      />
    </>
  );
}
