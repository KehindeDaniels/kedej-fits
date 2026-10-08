import { z } from "zod";

/* Shared by the share form (client) and the submission actions (server). */

export const MAX_PHOTOS = 6;
/** No visible limit — this only stops abuse (pasting a whole book). */
export const MAX_STORY = 10000;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

export const MAX_VIDEOS = 2;
/** Supabase's free plan caps any single upload at 50 MB; stay safely under. */
export const MAX_VIDEO_BYTES = 45 * 1024 * 1024;
export const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"] as const;

export const PHOTO_TYPES = ["image/webp", "image/jpeg", "image/png"] as const;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);

export const submissionSchema = z.object({
  name: z.string().trim().min(1, "Please add your name.").max(80),
  location: optionalText(80),
  instagram: z
    .string()
    .trim()
    .transform((v) => v.replace(/^@+/, ""))
    .pipe(
      z
        .string()
        .max(30)
        .regex(/^[A-Za-z0-9._]*$/, "That doesn't look like an Instagram handle."),
    )
    .optional()
    .transform((v) => (v ? `@${v}` : undefined)),
  piece: optionalText(120),
  /** Optional — photos and video can speak for themselves. */
  story: z
    .string()
    .trim()
    .max(MAX_STORY, "That's a lot of words — please shorten it a little.")
    .optional()
    .transform((v) => v ?? ""),
  consent: z.literal(true, { error: "Please confirm we may feature your story." }),
  /** Honeypot — real people never see or fill it. */
  website: z.string().max(0).optional(),
  /** When the form was opened, to turn away instant bot submissions. */
  startedAt: z.number(),
  photos: z
    .array(
      z.object({
        contentType: z.enum(PHOTO_TYPES),
        size: z.number().int().positive().max(MAX_PHOTO_BYTES),
        width: z.number().int().positive().max(10000),
        height: z.number().int().positive().max(10000),
      }),
    )
    .min(1, "Add at least one photo.")
    .max(MAX_PHOTOS, `Up to ${MAX_PHOTOS} photos.`),
  /** Optional clips, uploaded as-is after the photos. */
  videos: z
    .array(
      z.object({
        contentType: z.enum(VIDEO_TYPES),
        size: z.number().int().positive().max(MAX_VIDEO_BYTES, "Videos can be up to 45 MB."),
      }),
    )
    .max(MAX_VIDEOS, `Up to ${MAX_VIDEOS} videos.`)
    .optional(),
});

export type SubmissionInput = z.input<typeof submissionSchema>;

export type StartSubmissionResult =
  | {
      ok: true;
      storyId: string;
      secret: string;
      uploads: { path: string; token: string }[];
    }
  | { ok: false; error: string; fieldErrors?: Partial<Record<string, string>> };

export type FinishSubmissionResult = { ok: true } | { ok: false; error: string };
