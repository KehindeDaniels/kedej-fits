"use client";

import { useActionState, useMemo, useState } from "react";
import { format } from "date-fns";
import type { AdminStory } from "@/lib/admin/stories";
import { reviewStory, type ReviewState } from "../actions";

const LABEL = "text-[10px] tracking-[0.3em] text-ink/55";
const FIELD =
  "w-full border-b border-ink/20 bg-transparent py-2.5 text-[15px] text-ink transition-colors placeholder:text-ink/35 focus:border-ink focus:outline-none";
const BUTTON =
  "inline-flex min-h-11 items-center justify-center px-6 text-[10px] tracking-[0.26em] transition-colors disabled:opacity-50";

const STATUS_LABEL = { pending: "PENDING REVIEW", approved: "PUBLISHED", rejected: "REJECTED" };

/** Sentences of their story, offered as one-tap quote excerpts. */
function sentences(text: string) {
  return (text.match(/[^.!?]+[.!?]*/g) ?? [])
    .map((s) => s.trim())
    .filter((s) => s.length >= 12 && s.length <= 200);
}

export function ReviewForm({
  story,
  products,
}: {
  story: AdminStory;
  products: { id: string; label: string; name: string }[];
}) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(reviewStory, {});
  const [quote, setQuote] = useState(story.quote ?? "");
  const [confirmReject, setConfirmReject] = useState(false);
  const options = useMemo(() => sentences(story.story), [story.story]);

  const suggestedProduct =
    story.productId ??
    products.find((p) => p.name.toLowerCase() === story.submittedPiece?.toLowerCase())?.id ??
    "";
  const locked = story.status === "rejected";

  return (
    <form action={action} className="mt-8">
      <input type="hidden" name="id" value={story.id} />

      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p
            className={`inline-block px-2.5 py-1 text-[9px] tracking-[0.3em] ${
              story.status === "approved"
                ? "bg-ink text-ivory"
                : story.status === "pending"
                  ? "bg-gold/25 text-ink"
                  : "bg-ink/10 text-ink/60"
            }`}
          >
            {STATUS_LABEL[story.status]}
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,5vw,3.5rem)] leading-none">
            {story.name}
          </h1>
          <p className="mt-3 text-sm text-ink/60">
            {[
              story.location,
              story.instagram,
              story.submittedAt && `Submitted ${format(new Date(story.submittedAt), "d MMM yyyy, HH:mm")}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* ---------------- Photos */}
        <section aria-labelledby="photos-heading">
          <h2 id="photos-heading" className={LABEL}>
            PHOTOS &amp; VIDEOS ({story.media.length})
          </h2>
          {story.media.length === 0 ? (
            <p className="mt-4 text-sm text-ink/55">Photos were deleted when this story was rejected.</p>
          ) : (
            <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {story.media.map((media, i) => (
                <li key={media.id} className="flex flex-col gap-3">
                  <a
                    href={media.url}
                    target="_blank"
                    rel="noreferrer"
                    className="relative block aspect-[4/5] overflow-hidden bg-ink/10"
                  >
                    {media.type === "video" ? (
                      <video
                        src={media.url}
                        controls
                        playsInline
                        preload="metadata"
                        className="size-full object-cover"
                      />
                    ) : (
                      // Signed storage URL — not routed through next/image.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={media.url} alt={`Photo ${i + 1}`} className="size-full object-cover" />
                    )}
                  </a>
                  <fieldset disabled={locked} className="flex flex-col gap-2 text-[13px]">
                    {media.type === "video" ? (
                      <span className="text-ink/55">Video</span>
                    ) : (
                      <label className="flex cursor-pointer items-center gap-2">
                        <input
                          type="radio"
                          name="cover"
                          value={media.id}
                          defaultChecked={media.isCover}
                          className="accent-ink"
                        />
                        Cover photo
                      </label>
                    )}
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        name="hidden"
                        value={media.id}
                        defaultChecked={media.hidden}
                        className="accent-ink"
                      />
                      Hide from site
                    </label>
                    <label className="flex items-center gap-2 text-ink/70">
                      Order
                      <select
                        name={`order:${media.id}`}
                        defaultValue={media.sortOrder}
                        className="cursor-pointer border-b border-ink/20 bg-transparent py-0.5 focus:border-ink focus:outline-none"
                      >
                        {story.media.map((_, n) => (
                          <option key={n} value={n}>
                            {n + 1}
                          </option>
                        ))}
                      </select>
                    </label>
                  </fieldset>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ---------------- Words and presentation */}
        <div className="flex flex-col gap-10">
          <section aria-labelledby="words-heading">
            <h2 id="words-heading" className={LABEL}>
              THEIR TESTIMONIAL — AS SUBMITTED
            </h2>
            <blockquote className="mt-4 border-l-2 border-gold/60 pl-5 font-display text-[1.2rem] leading-relaxed">
              {story.story || "No written words — photos/video only."}
            </blockquote>
            {story.submittedPiece && (
              <p className="mt-4 text-sm text-ink/60">
                They said they wore: <span className="text-ink">{story.submittedPiece}</span>
              </p>
            )}
          </section>

          <fieldset disabled={locked || pending} className="flex flex-col gap-8">
            <label className="flex flex-col gap-1">
              <span className={LABEL}>LINK TO A PIECE</span>
              <select
                name="productId"
                defaultValue={suggestedProduct}
                className={`${FIELD} cursor-pointer`}
              >
                <option value="">No piece — leave unlinked</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <span className="mt-1 text-xs text-ink/50">
                Linked: visitors see the piece and its price. Unlinked: the WhatsApp button asks about this look itself.
              </span>
            </label>

            <label className="flex flex-col gap-1">
              <span className={LABEL}>OCCASION</span>
              <input
                name="occasion"
                maxLength={60}
                defaultValue={story.occasion ?? ""}
                placeholder="e.g. Wedding"
                className={FIELD}
              />
            </label>

            <div className="flex flex-col gap-1">
              <label htmlFor="quote" className={LABEL}>
                QUOTE ON THE CARD
              </label>
              <textarea
                id="quote"
                name="quote"
                rows={2}
                maxLength={200}
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="Leave empty to use their first sentence"
                className={`${FIELD} resize-none leading-snug`}
              />
              <span className="mt-1 text-xs text-ink/50">
                Must be their own words. Tap a sentence to use it:
              </span>
              {options.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {options.map((sentence) => (
                    <button
                      key={sentence}
                      type="button"
                      onClick={() => setQuote(sentence)}
                      className={`border px-3 py-1.5 text-left text-xs leading-snug transition-colors ${
                        quote === sentence
                          ? "border-ink bg-ink text-ivory"
                          : "border-ink/20 hover:border-ink"
                      }`}
                    >
                      {sentence}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </fieldset>

          {(state.error || state.message) && (
            <p
              role={state.error ? "alert" : "status"}
              className={`border-l-2 pl-4 text-sm ${
                state.error ? "border-[#9b3b2f] text-[#9b3b2f]" : "border-ink text-ink"
              }`}
            >
              {state.error ?? state.message}
            </p>
          )}

          {!locked && (
            <div className="flex flex-wrap gap-3 border-t border-ink/10 pt-8">
              {story.status === "pending" && (
                <button
                  type="submit"
                  name="intent"
                  value="approve"
                  disabled={pending}
                  className={`${BUTTON} bg-ink text-ivory hover:bg-brown`}
                >
                  APPROVE &amp; PUBLISH
                </button>
              )}
              <button
                type="submit"
                name="intent"
                value="save"
                disabled={pending}
                className={`${BUTTON} border border-ink/25 hover:border-ink`}
              >
                {pending ? "SAVING…" : "SAVE CHANGES"}
              </button>
              {story.status === "approved" && (
                <button
                  type="submit"
                  name="intent"
                  value="unpublish"
                  disabled={pending}
                  className={`${BUTTON} border border-ink/25 hover:border-ink`}
                >
                  UNPUBLISH
                </button>
              )}

              <div className="ml-auto flex items-center gap-3">
                {confirmReject ? (
                  <>
                    <span className="text-xs text-ink/60">Deletes the photos for good.</span>
                    <button
                      type="submit"
                      name="intent"
                      value="reject"
                      disabled={pending}
                      className={`${BUTTON} bg-[#9b3b2f] text-ivory hover:bg-[#82301f]`}
                    >
                      CONFIRM REJECT
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReject(false)}
                      className="text-xs text-ink/60 underline-offset-4 hover:underline"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReject(true)}
                    className={`${BUTTON} text-[#9b3b2f] hover:bg-[#9b3b2f]/8`}
                  >
                    REJECT
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
