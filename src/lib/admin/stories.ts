import "server-only";

import { createServiceClient } from "@/lib/supabase/admin";
import {
  PUBLIC_STORIES_BUCKET,
  SUBMISSIONS_BUCKET,
  publicStoryMediaUrl,
} from "@/lib/supabase/env";

/*
 * Admin reads and storage housekeeping for client stories. Callers must have
 * passed `requireAdmin()` first — this module uses the service client.
 */

export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export interface AdminStoryMedia {
  id: string;
  url: string;
  type: "image" | "video";
  width: number | null;
  height: number | null;
  sortOrder: number;
  isCover: boolean;
  hidden: boolean;
}

export interface AdminStory {
  id: string;
  name: string;
  location: string | null;
  instagram: string | null;
  story: string;
  submittedPiece: string | null;
  quote: string | null;
  productId: string | null;
  occasion: string | null;
  status: ReviewStatus;
  submittedAt: string | null;
  reviewedAt: string | null;
  media: AdminStoryMedia[];
  /** All photos, including any not loaded into `media`. */
  mediaCount: number;
}

interface MediaRow {
  id: string;
  bucket: string;
  path: string;
  type: string;
  width: number | null;
  height: number | null;
  sort_order: number;
  is_cover: boolean;
  hidden: boolean;
}

const STORY_COLUMNS =
  "id, name, location, instagram, story, submitted_piece, quote, product_id, occasion, status, submitted_at, reviewed_at, client_story_media (id, bucket, path, type, width, height, sort_order, is_cover, hidden)";

/** Viewable URLs: public objects directly, private ones via short-lived signed URLs. */
async function resolveMedia(rows: MediaRow[]): Promise<AdminStoryMedia[]> {
  const supabase = createServiceClient();
  const privatePaths = rows.filter((m) => m.bucket === SUBMISSIONS_BUCKET).map((m) => m.path);
  const signed = new Map<string, string>();
  if (privatePaths.length > 0) {
    const { data } = await supabase.storage
      .from(SUBMISSIONS_BUCKET)
      .createSignedUrls(privatePaths, 60 * 60);
    data?.forEach((item) => item.signedUrl && signed.set(item.path ?? "", item.signedUrl));
  }
  return [...rows]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((m) => ({
      id: m.id,
      url: m.bucket === PUBLIC_STORIES_BUCKET ? publicStoryMediaUrl(m.path) : (signed.get(m.path) ?? ""),
      type: m.type === "video" ? ("video" as const) : ("image" as const),
      width: m.width,
      height: m.height,
      sortOrder: m.sort_order,
      isCover: m.is_cover,
      hidden: m.hidden,
    }));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Supabase row
function toAdminStory(row: any, media: AdminStoryMedia[]): AdminStory {
  return {
    id: row.id,
    name: row.name,
    location: row.location,
    instagram: row.instagram,
    story: row.story,
    submittedPiece: row.submitted_piece,
    quote: row.quote,
    productId: row.product_id,
    occasion: row.occasion,
    status: row.status,
    submittedAt: row.submitted_at,
    reviewedAt: row.reviewed_at,
    media,
    mediaCount: row.client_story_media?.length ?? media.length,
  };
}

export async function getStoryCounts(): Promise<Record<ReviewStatus, number>> {
  const supabase = createServiceClient();
  const entries = await Promise.all(
    REVIEW_STATUSES.map(async (status) => {
      const { count } = await supabase
        .from("client_stories")
        .select("id", { count: "exact", head: true })
        .eq("status", status);
      return [status, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<ReviewStatus, number>;
}

export async function listStories(status: ReviewStatus): Promise<AdminStory[]> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("client_stories")
    .select(STORY_COLUMNS)
    .eq("status", status)
    // Oldest first while waiting, newest first once reviewed.
    .order("submitted_at", { ascending: status === "pending" })
    .limit(100);
  if (error) throw error;

  // Only the cover is needed for the list.
  return Promise.all(
    data.map(async (row) => {
      const media = row.client_story_media as MediaRow[];
      const cover =
        media.find((m) => m.is_cover && m.type === "image") ??
        media.find((m) => m.type === "image") ??
        media[0];
      return toAdminStory(row, cover ? await resolveMedia([cover]) : []);
    }),
  );
}

export async function getStoryForReview(id: string): Promise<AdminStory | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("client_stories")
    .select(STORY_COLUMNS)
    .eq("id", id)
    .neq("status", "uploading")
    .maybeSingle();
  if (error || !data) return null;
  return toAdminStory(data, await resolveMedia(data.client_story_media as MediaRow[]));
}

/**
 * Puts every photo where its visibility says it belongs: published, visible
 * photos in the public bucket; everything else private.
 */
export async function syncStoryMedia(storyId: string) {
  const supabase = createServiceClient();
  const { data: story } = await supabase
    .from("client_stories")
    .select("status, client_story_media (id, bucket, path, hidden)")
    .eq("id", storyId)
    .single();
  if (!story) return;

  for (const media of story.client_story_media as Pick<MediaRow, "id" | "bucket" | "path" | "hidden">[]) {
    const target =
      story.status === "approved" && !media.hidden ? PUBLIC_STORIES_BUCKET : SUBMISSIONS_BUCKET;
    if (media.bucket === target) continue;
    const { error } = await supabase.storage
      .from(media.bucket)
      .move(media.path, media.path, { destinationBucket: target });
    if (error) throw error;
    await supabase.from("client_story_media").update({ bucket: target }).eq("id", media.id);
  }
}

/** Deletes every photo of a story from storage and the media table. */
export async function deleteStoryMedia(storyId: string) {
  const supabase = createServiceClient();
  const { data: media } = await supabase
    .from("client_story_media")
    .select("bucket, path")
    .eq("story_id", storyId);
  for (const bucket of [SUBMISSIONS_BUCKET, PUBLIC_STORIES_BUCKET]) {
    const paths = (media ?? []).filter((m) => m.bucket === bucket).map((m) => m.path);
    if (paths.length > 0) await supabase.storage.from(bucket).remove(paths);
  }
  await supabase.from("client_story_media").delete().eq("story_id", storyId);
}
