import "server-only";

import { updateTag } from "next/cache";
import { TAG } from "@/lib/catalogue/cache-tags";

/**
 * Called after an admin saves something public. Expires the tags that show it
 * (see lib/catalogue/cache-tags.ts), and with them every static page, share
 * image and sitemap file built from that data. Nothing re-renders until its
 * next visit, and pages that don't show the change are left alone.
 *
 * Server Actions only: the admin sees their own change on the next request.
 */
export function refreshTags(tags: Iterable<string>) {
  for (const tag of tags) updateTag(tag);
}

export const refreshSettings = () => refreshTags([TAG.settings]);
/** Prices also decide listing order, price filters and each piece's offer. */
export const refreshPricing = () => refreshTags([TAG.pricing]);
