"use server";

import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { createServiceClient } from "@/lib/supabase/admin";
import { SUBMISSIONS_BUCKET } from "@/lib/supabase/env";
import {
  submissionSchema,
  type FinishSubmissionResult,
  type StartSubmissionResult,
} from "@/lib/stories/submission";

/** Submissions allowed per visitor (by hashed IP) per hour. */
const HOURLY_LIMIT = 3;
/** Faster than this from opening the form is a bot. */
const MIN_FILL_MS = 3000;

const EXTENSION = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
} as const;

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

async function visitorHash() {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const salt = process.env.STORY_IP_SALT || process.env.SUPABASE_SECRET_KEY || "";
  return sha256(`${salt}:${ip}`);
}

/**
 * Step 1 of a loginless submission: validate, rate-limit, save the story as
 * `uploading`, and hand back one-time signed URLs so the browser uploads the
 * photos straight to the private bucket (no large bodies through Next.js).
 */
export async function startStorySubmission(input: unknown): Promise<StartSubmissionResult> {
  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
  }
  const data = parsed.data;

  if (data.website || Date.now() - data.startedAt < MIN_FILL_MS) {
    return { ok: false, error: "Something went wrong — please try again." };
  }

  const supabase = createServiceClient();
  const ipHash = await visitorHash();

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await supabase
    .from("client_stories")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if ((count ?? 0) >= HOURLY_LIMIT) {
    return {
      ok: false,
      error: "You've shared a few stories already — please try again in an hour.",
    };
  }

  const secret = randomBytes(24).toString("base64url");
  const { data: story, error } = await supabase
    .from("client_stories")
    .insert({
      name: data.name,
      location: data.location,
      instagram: data.instagram,
      story: data.story,
      submitted_piece: data.piece,
      consent: data.consent,
      status: "uploading",
      upload_secret_hash: sha256(secret),
      ip_hash: ipHash,
    })
    .select("id")
    .single();
  if (error || !story) {
    console.error("[stories] insert failed", error);
    return { ok: false, error: "We couldn't save your story — please try again." };
  }

  // Photos first (the first is the cover), then any videos.
  const videos = data.videos ?? [];
  const media = [
    ...data.photos.map((photo, i) => ({
      story_id: story.id,
      path: `${story.id}/${randomUUID()}.${EXTENSION[photo.contentType]}`,
      type: "image",
      width: photo.width,
      height: photo.height,
      sort_order: i,
      is_cover: i === 0,
    })),
    ...videos.map((video, i) => ({
      story_id: story.id,
      path: `${story.id}/${randomUUID()}.${EXTENSION[video.contentType]}`,
      type: "video",
      width: null,
      height: null,
      sort_order: data.photos.length + i,
      is_cover: false,
    })),
  ];
  const { error: mediaError } = await supabase.from("client_story_media").insert(media);
  if (mediaError) {
    console.error("[stories] media insert failed", mediaError);
    await supabase.from("client_stories").delete().eq("id", story.id);
    return { ok: false, error: "We couldn't save your story — please try again." };
  }

  const uploads = [];
  for (const { path } of media) {
    const { data: signed, error: signError } = await supabase.storage
      .from(SUBMISSIONS_BUCKET)
      .createSignedUploadUrl(path);
    if (signError || !signed) {
      console.error("[stories] signed upload url failed", signError);
      await supabase.from("client_stories").delete().eq("id", story.id);
      return { ok: false, error: "We couldn't prepare your upload — please try again." };
    }
    uploads.push({ path, token: signed.token });
  }

  return { ok: true, storyId: story.id, secret, uploads };
}

/** Step 2: confirm every photo arrived, then queue the story for review. */
export async function finishStorySubmission(input: {
  storyId: string;
  secret: string;
}): Promise<FinishSubmissionResult> {
  if (typeof input?.storyId !== "string" || typeof input?.secret !== "string") {
    return { ok: false, error: "Something went wrong — please try again." };
  }
  const supabase = createServiceClient();

  const { data: story } = await supabase
    .from("client_stories")
    .select("id, status, upload_secret_hash, client_story_media (path)")
    .eq("id", input.storyId)
    .maybeSingle();

  const expected = Buffer.from(story?.upload_secret_hash ?? "", "hex");
  const given = Buffer.from(sha256(input.secret), "hex");
  if (
    !story ||
    story.status !== "uploading" ||
    expected.length !== given.length ||
    !timingSafeEqual(expected, given)
  ) {
    return { ok: false, error: "This upload has expired — please submit again." };
  }

  const { data: objects } = await supabase.storage
    .from(SUBMISSIONS_BUCKET)
    .list(story.id, { limit: 100 });
  const uploaded = new Set((objects ?? []).map((o) => `${story.id}/${o.name}`));
  const missing = story.client_story_media.filter((m) => !uploaded.has(m.path));
  if (missing.length > 0) {
    return { ok: false, error: "Some files didn't finish uploading — please try again." };
  }

  const { error } = await supabase
    .from("client_stories")
    .update({
      status: "pending",
      submitted_at: new Date().toISOString(),
      upload_secret_hash: null,
    })
    .eq("id", story.id);
  if (error) {
    console.error("[stories] finish failed", error);
    return { ok: false, error: "We couldn't finish your submission — please try again." };
  }

  return { ok: true };
}
