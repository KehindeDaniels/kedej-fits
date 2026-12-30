"use client";

import { useState } from "react";
import { clean, formatTitle } from "@/lib/seo/text";
import { LABEL } from "./ui";

/*
 * The SEO block of the product and collection forms. Two optional fields —
 * left empty, the site writes the title and description itself from the
 * piece's own details (lib/seo/copy.ts), and this panel shows exactly what
 * that will be, so editors only step in when they have something better.
 */

/** Current values of an uncontrolled form, for the live preview. */
export function readForm(form: HTMLFormElement): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of new FormData(form)) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

const TITLE_GUIDE = [50, 60] as const;
const DESCRIPTION_GUIDE = [120, 160] as const;

const COUNTER_FIELD =
  "w-full border border-ink/15 bg-transparent px-3 py-2.5 text-[14px] leading-relaxed transition-colors placeholder:text-ink/35 focus:border-ink focus:outline-none";

function Counter({
  length,
  guide,
  custom,
}: {
  length: number;
  guide: readonly [number, number];
  custom: boolean;
}) {
  const [, max] = guide;
  return (
    <p className="mt-1.5 flex flex-wrap justify-between gap-x-4 text-xs text-ink/50">
      <span>
        {custom ? "✓ Using your own text" : "Automatic — written from the details above"}
      </span>
      <span className={`tabular-nums ${length > max ? "text-[#9b3b2f]" : ""}`}>
        {length} characters · aim for about {guide[0]}–{max}
      </span>
    </p>
  );
}

export function SeoFields({
  siteUrl,
  path,
  generatedTitle,
  generatedDescription,
  defaultTitle = "",
  defaultDescription = "",
  imageUrl,
  published,
}: {
  siteUrl: string;
  /** Where the page lives, e.g. /collections/suits/midnight-two-piece. */
  path: string;
  /** What the site publishes when the fields below are empty (live from the form). */
  generatedTitle: string;
  generatedDescription: string;
  defaultTitle?: string;
  defaultDescription?: string;
  /** Main photo, used in the share preview. */
  imageUrl?: string;
  /** Whether the page is public — drives the indexing note. */
  published: boolean;
}) {
  const [title, setTitle] = useState(defaultTitle);
  const [description, setDescription] = useState(defaultDescription);

  const customTitle = clean(title);
  const customDescription = clean(description);
  const shownTitle = formatTitle(customTitle || generatedTitle);
  const shownDescription = customDescription || generatedDescription;
  const host = new URL(siteUrl).host;

  return (
    <section aria-labelledby="seo-heading" className="flex flex-col gap-6 border-t border-ink/10 pt-8">
      <div>
        <h2 id="seo-heading" className={LABEL}>
          SEARCH &amp; SHARING
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-ink/50">
          Optional. Leave both empty and the site writes them for you. Search engines may still
          choose their own wording.
        </p>
      </div>

      <label className="flex flex-col">
        <span className="text-[10px] tracking-[0.25em] text-ink/45">SEO TITLE</span>
        <input
          name="seoTitle"
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={generatedTitle}
          className={`${COUNTER_FIELD} mt-1`}
        />
        <Counter length={shownTitle.length} guide={TITLE_GUIDE} custom={Boolean(customTitle)} />
        <span className="mt-1 text-xs text-ink/40">“| KAYDEJ FITS” is added when it fits.</span>
      </label>

      <label className="flex flex-col">
        <span className="text-[10px] tracking-[0.25em] text-ink/45">META DESCRIPTION</span>
        <textarea
          name="seoDescription"
          maxLength={300}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={generatedDescription}
          rows={3}
          className={`${COUNTER_FIELD} field-sizing-content mt-1 min-h-20 resize-none`}
        />
        <Counter
          length={shownDescription.length}
          guide={DESCRIPTION_GUIDE}
          custom={Boolean(customDescription)}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-[10px] tracking-[0.25em] text-ink/45">GOOGLE PREVIEW</p>
          <div className="mt-2 border border-ink/10 bg-white p-4">
            <p className="truncate text-xs text-[#202124]">
              {host}
              <span className="text-[#5f6368]"> › {path.replace(/^\//, "").split("/").join(" › ")}</span>
            </p>
            <p className="mt-1 line-clamp-2 text-[17px] leading-snug text-[#1a0dab]">{shownTitle}</p>
            <p className="mt-1 line-clamp-3 text-[13px] leading-snug text-[#4d5156]">
              {shownDescription}
            </p>
          </div>
        </div>

        <div>
          <p className="text-[10px] tracking-[0.25em] text-ink/45">WHEN SHARED</p>
          <div className="mt-2 overflow-hidden border border-ink/10 bg-white">
            <div className="aspect-[1200/630] bg-ink/10">
              {imageUrl ? (
                // Storage URL preview — not routed through next/image.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="" className="size-full object-cover object-top" />
              ) : (
                <div className="flex size-full items-center justify-center p-4 text-center text-xs text-ink/45">
                  Add a photo — the share image is made from it.
                </div>
              )}
            </div>
            <div className="p-3">
              <p className="text-[11px] tracking-wide text-ink/45 uppercase">{host}</p>
              <p className="mt-0.5 line-clamp-1 text-[14px] font-medium">{shownTitle}</p>
              <p className="line-clamp-2 text-xs text-ink/60">{shownDescription}</p>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-ink/50">
        {published
          ? "Indexing: this page is public and in the sitemap. The share image (name, collection and main photo) is generated automatically and refreshes when you save."
          : "Indexing: this page is hidden from search engines until it is shown on the site."}
      </p>
    </section>
  );
}
