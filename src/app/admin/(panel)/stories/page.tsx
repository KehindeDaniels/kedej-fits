import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { requireAdmin } from "@/lib/admin/dal";
import {
  REVIEW_STATUSES,
  getStoryCounts,
  listStories,
  type ReviewStatus,
} from "@/lib/admin/stories";

const TABS: Record<ReviewStatus, { label: string; empty: string }> = {
  pending: {
    label: "Pending",
    empty: "No testimonials waiting. New submissions appear here as soon as they arrive.",
  },
  approved: { label: "Published", empty: "Nothing published yet." },
  rejected: { label: "Rejected", empty: "No rejected stories." },
};

export default async function AdminStoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const { status: raw } = await searchParams;
  const status: ReviewStatus = REVIEW_STATUSES.includes(raw as ReviewStatus)
    ? (raw as ReviewStatus)
    : "pending";

  const [counts, stories] = await Promise.all([getStoryCounts(), listStories(status)]);

  return (
    <>
      <p className="text-[10px] tracking-[0.34em] text-ink/55">REVIEW &amp; PUBLISH</p>
      <h1 className="mt-4 font-display text-[clamp(2.4rem,5vw,3.5rem)] leading-none">
        Testimonials
      </h1>

      <nav aria-label="Story status" className="mt-10 flex gap-8 border-b border-ink/10">
        {REVIEW_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/stories?status=${s}`}
            aria-current={s === status ? "page" : undefined}
            className={`-mb-px border-b pb-4 text-[13px] transition-colors ${
              s === status ? "border-ink text-ink" : "border-transparent text-ink/50 hover:text-ink"
            }`}
          >
            {TABS[s].label}
            <span className="ml-2 text-ink/45 tabular-nums">{counts[s]}</span>
          </Link>
        ))}
      </nav>

      {stories.length === 0 ? (
        <p className="py-24 text-center font-display text-[1.2rem] text-ink/55">
          {TABS[status].empty}
        </p>
      ) : (
        <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {stories.map((story) => {
            const cover = story.media[0];
            return (
              <li key={story.id}>
                <Link
                  href={`/admin/stories/${story.id}`}
                  className="group block focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-ink/10">
                    {cover?.url ? (
                      // Signed storage URL — not routed through next/image.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cover.url}
                        alt=""
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center text-xs text-ink/45">
                        Photos removed
                      </span>
                    )}
                    {story.mediaCount > 1 && (
                      <span className="absolute top-3 left-3 bg-ink/70 px-2 py-1 text-[9px] tracking-[0.25em] text-ivory tabular-nums">
                        {story.mediaCount} PHOTOS
                      </span>
                    )}
                  </div>
                  <p className="mt-4 flex items-baseline justify-between gap-4">
                    <span className="font-display text-xl">{story.name}</span>
                    {story.submittedAt && (
                      <span className="shrink-0 text-xs text-ink/50">
                        {formatDistanceToNow(new Date(story.submittedAt), { addSuffix: true })}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-ink/55">
                    {[story.location, story.submittedPiece].filter(Boolean).join(" · ") || "—"}
                  </p>
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink/70">
                    {story.story || "No written words — photos/video only."}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
