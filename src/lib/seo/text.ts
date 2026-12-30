/*
 * Text helpers shared by every SEO builder.
 *
 * Length targets (guidance, not hard limits — Google truncates by pixel width):
 *   title        ≤ 60 characters including the brand suffix
 *   description  ≈ 120–160 characters
 */
import { SITE_NAME } from "@/lib/seo/config";

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;
const BRAND_SUFFIX = ` | ${SITE_NAME}`;

/** Collapse whitespace and strip markup characters. */
export function clean(text: string | null | undefined): string {
  return (text ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

/** Cut at a word boundary (never mid-word), adding an ellipsis when cut. */
export function truncate(text: string, max: number): string {
  const t = clean(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:—-]+$/, "")}…`;
}

/** Prefer ending on a full sentence within `max`; fall back to a word cut. */
export function summarise(text: string, max = DESCRIPTION_MAX): string {
  const t = clean(text);
  if (t.length <= max) return t;
  const sentences = t.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? [];
  let out = "";
  for (const s of sentences) {
    if ((out + s).trim().length > max) break;
    out = `${out}${s}`;
  }
  return out.trim().length >= max * 0.5 ? out.trim() : truncate(t, max);
}

/**
 * "Name | KAYDEJ FITS" when it fits within the title target, otherwise just
 * "Name" — never a title that gets cut off in results. Titles that already
 * carry the brand are left alone.
 */
export function formatTitle(base: string): string {
  const title = clean(base);
  if (title.toUpperCase().includes(SITE_NAME)) return title;
  return title.length + BRAND_SUFFIX.length <= TITLE_MAX ? `${title}${BRAND_SUFFIX}` : title;
}

/** "A", "A and B", "A, B and C". */
export function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** Whether `haystack` already mentions any of the (case-insensitive) words. */
export function mentions(haystack: string, ...needles: (string | undefined)[]): boolean {
  const h = haystack.toLowerCase();
  return needles.some((n) => n && h.includes(n.toLowerCase()));
}

/** Option labels that are prompts, not real attributes ("Help me choose"). */
const NON_ATTRIBUTE = /help me|something else|made to measure|^other$/i;
export function realOptions(options: string[]): string[] {
  return options.map(clean).filter((o) => o && !NON_ATTRIBUTE.test(o));
}
