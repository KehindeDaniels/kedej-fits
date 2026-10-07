/*
 * Supabase connection settings — see .env.example. The publishable key is
 * safe in the browser (it can do nothing on its own: every table has RLS and
 * no public policies); the secret key is server-only.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

/** Private: submissions awaiting review. */
export const SUBMISSIONS_BUCKET = "story-submissions";
/** Public: photos of approved stories. */
export const PUBLIC_STORIES_BUCKET = "client-stories";
/** Public: collection and product photography, managed in /admin. */
export const CATALOGUE_BUCKET = "catalogue";

export function catalogueMediaUrl(path: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/${CATALOGUE_BUCKET}/${path}`;
}

export function publicStoryMediaUrl(path: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/${PUBLIC_STORIES_BUCKET}/${path}`;
}
