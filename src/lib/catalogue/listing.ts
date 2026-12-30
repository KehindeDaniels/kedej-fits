import "server-only";

import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import {
  catalogueUrl,
  catalogueQueryString,
  requestedQueryString,
  type RawParams,
} from "@/lib/catalogue/query";
import { getListing } from "@/lib/data/catalogue";

/** One read per render: metadata, page and JSON-LD ask for the same listing. */
const load = cache((collectionId: string | undefined, queryString: string) => {
  const params: RawParams = {};
  for (const [key, value] of new URLSearchParams(queryString)) params[key] ??= value;
  return getListing({ collectionId, params });
});

export function loadListing(raw: RawParams, collectionId?: string) {
  return load(collectionId, requestedQueryString(raw));
}

/**
 * The listing at its one canonical address. Any other spelling of the same
 * state (?page=1, an unknown fabric, parameters out of order) redirects there,
 * and a page past the end is a real 404. Call it before rendering anything.
 */
export async function resolveListing(path: string, raw: RawParams, collectionId?: string) {
  const listing = await loadListing(raw, collectionId);
  if (requestedQueryString(raw) !== catalogueQueryString(listing.query)) {
    permanentRedirect(catalogueUrl(path, listing.query));
  }
  if (listing.query.page > listing.pages) notFound();
  return listing;
}
