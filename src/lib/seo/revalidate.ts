import "server-only";

import { revalidatePath } from "next/cache";

/**
 * Called after an admin saves anything public (catalogue, settings). Marks
 * the cached pages stale — they re-render on their next visit, not all at once
 * — which refreshes, in one step, each page's metadata, JSON-LD and share
 * image, plus the sitemap (new/removed/renamed products and collections).
 *
 * Everything is covered because everything shares the catalogue: every page
 * carries the collection menu and footer settings, and collection pages list
 * their products.
 */
export function revalidateSite() {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
}
