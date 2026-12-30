"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Plus, X } from "lucide-react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { useScrollLock } from "@/components/stories/story-viewer";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { SUBMISSIONS_BUCKET, isSupabaseConfigured } from "@/lib/supabase/env";
import { preparePhoto, type PreparedPhoto } from "@/lib/stories/prepare-photo";
import {
  finishStorySubmission,
  startStorySubmission,
} from "@/lib/stories/submission-actions";
import {
  MAX_PHOTOS,
  MAX_STORY,
  MAX_VIDEOS,
  MAX_VIDEO_BYTES,
  VIDEO_TYPES,
} from "@/lib/stories/submission";
import {
  buildStoryNotificationMessage,
  buildStorySubmissionMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

const FIELD =
  "w-full border-b border-ink/20 bg-transparent py-3 font-display text-[1.15rem] text-ink transition-colors placeholder:text-ink/65 focus:border-ink focus:outline-none aria-invalid:border-[#9b3b2f]";
const LABEL = "text-[11px] tracking-[0.3em] text-ink/60";

interface Photo {
  id: string;
  file: File;
  preview: string;
  prepared?: PreparedPhoto;
  error?: string;
}

interface Clip {
  id: string;
  file: File;
  url: string;
}

type Phase =
  | { step: "form" }
  | { step: "sending"; label: string }
  | { step: "done"; name: string; piece?: string; viaWhatsApp: boolean };

/**
 * Loginless "Leave a testimonial" sheet. Photos are resized and stripped of
 * metadata in the browser, uploaded straight to private storage, and the
 * story waits as `pending` until an admin approves it.
 *
 * Without Supabase configured (local design work), sending falls back to
 * handing the story to the team on WhatsApp.
 */
export function ShareStoryDialog({
  open,
  onClose,
  pieces,
}: {
  open: boolean;
  onClose: () => void;
  /** Names of pieces a client might have worn. */
  pieces: string[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<Phase>({ step: "form" });
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [videos, setVideos] = useState<Clip[]>([]);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const startedAt = useRef(0);
  const { whatsappNumber } = useSiteSettings();
  const id = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      startedAt.current = Date.now();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useScrollLock(open);

  // Release preview URLs once photos leave the list.
  const previews = useRef(new Set<string>());
  useEffect(() => {
    const current = new Set(photos.map((p) => p.preview));
    previews.current.forEach((url) => {
      if (!current.has(url)) URL.revokeObjectURL(url);
    });
    previews.current = current;
  }, [photos]);

  const reset = () => {
    setPhase({ step: "form" });
    setPhotos([]);
    setVideos((list) => {
      list.forEach((v) => URL.revokeObjectURL(v.url));
      return [];
    });
    setErrors({});
    setFormError(null);
  };

  const addVideos = (files: FileList | null) => {
    if (!files) return;
    let problem: string | undefined;
    const added: Clip[] = [];
    for (const file of Array.from(files)) {
      if (videos.length + added.length >= MAX_VIDEOS) {
        problem = `You can add up to ${MAX_VIDEOS} videos.`;
        break;
      }
      if (!(VIDEO_TYPES as readonly string[]).includes(file.type)) {
        problem = "Please use an MP4, MOV or WebM video.";
      } else if (file.size > MAX_VIDEO_BYTES) {
        problem = `“${file.name}” is over 45 MB — trim it or send a shorter clip.`;
      } else {
        added.push({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) });
      }
    }
    setErrors((e) => ({ ...e, videos: problem }));
    if (added.length > 0) setVideos((list) => [...list, ...added]);
  };

  /** One picker for both: photos and videos are sorted by type. */
  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const all = Array.from(files);
    const toList = (items: File[]) => {
      const dt = new DataTransfer();
      items.forEach((f) => dt.items.add(f));
      return dt.files;
    };
    addPhotos(toList(all.filter((f) => f.type.startsWith("image/"))));
    addVideos(toList(all.filter((f) => !f.type.startsWith("image/"))));
  };

  const removeVideo = (clipId: string) =>
    setVideos((list) => {
      const gone = list.find((v) => v.id === clipId);
      if (gone) URL.revokeObjectURL(gone.url);
      return list.filter((v) => v.id !== clipId);
    });

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const added: Photo[] = Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, MAX_PHOTOS - photos.length)
      .map((file) => ({ id: crypto.randomUUID(), file, preview: URL.createObjectURL(file) }));
    if (added.length === 0) return;
    setPhotos((list) => [...list, ...added]);
    setErrors((e) => ({ ...e, photos: undefined }));

    // Prepare in the background so sending is quick.
    for (const photo of added) {
      preparePhoto(photo.file)
        .then((prepared) =>
          setPhotos((list) => list.map((p) => (p.id === photo.id ? { ...p, prepared } : p))),
        )
        .catch(() =>
          setPhotos((list) =>
            list.map((p) =>
              p.id === photo.id
                ? { ...p, error: "We can't read this photo — try a JPEG or PNG." }
                : p,
            ),
          ),
        );
    }
  };

  const removePhoto = (photoId: string) =>
    setPhotos((list) => list.filter((p) => p.id !== photoId));

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const fields = {
      name: get("name"),
      location: get("location"),
      instagram: get("instagram"),
      piece: get("piece"),
      story: get("story"),
      consent: data.get("consent") === "on",
      website: get("website"),
    };

    if (!isSupabaseConfigured) {
      const handle = fields.instagram.replace(/^@+/, "");
      window.open(
        buildWhatsAppUrl(
          buildStorySubmissionMessage({
            name: fields.name,
            location: fields.location || undefined,
            piece: fields.piece || undefined,
            message: fields.story,
            instagram: handle ? `@${handle}` : undefined,
          }),
          whatsappNumber,
        ),
        "_blank",
        "noopener,noreferrer",
      );
      setPhase({ step: "done", name: firstName(fields.name), viaWhatsApp: true });
      return;
    }

    if (photos.length === 0) {
      setErrors({ photos: "Add at least one photo." });
      return;
    }
    if (photos.some((p) => p.error)) {
      setErrors({ photos: "Remove the photos we couldn't read, then try again." });
      return;
    }

    setErrors({});
    setFormError(null);
    setPhase({ step: "sending", label: "Preparing your photos" });

    try {
      const prepared = await Promise.all(photos.map((p) => p.prepared ?? preparePhoto(p.file)));

      const started = await startStorySubmission({
        ...fields,
        startedAt: startedAt.current,
        photos: prepared.map((p) => ({
          contentType: p.contentType,
          size: p.blob.size,
          width: p.width,
          height: p.height,
        })),
        videos: videos.map((v) => ({ contentType: v.file.type, size: v.file.size })),
      });
      if (!started.ok) {
        setErrors(started.fieldErrors ?? {});
        setFormError(started.error);
        setPhase({ step: "form" });
        return;
      }

      const supabase = createBrowserSupabase();
      for (const [i, upload] of started.uploads.entries()) {
        const isPhoto = i < prepared.length;
        setPhase({
          step: "sending",
          label: isPhoto
            ? `Uploading photo ${i + 1} of ${prepared.length}`
            : `Uploading video ${i - prepared.length + 1} of ${videos.length} — this can take a minute`,
        });
        const body = isPhoto ? prepared[i].blob : videos[i - prepared.length].file;
        const { error } = await supabase.storage
          .from(SUBMISSIONS_BUCKET)
          .uploadToSignedUrl(upload.path, upload.token, body, {
            contentType: isPhoto ? prepared[i].contentType : videos[i - prepared.length].file.type,
          });
        if (error) throw error;
      }

      setPhase({ step: "sending", label: "Finishing" });
      const finished = await finishStorySubmission({
        storyId: started.storyId,
        secret: started.secret,
      });
      if (!finished.ok) {
        setFormError(finished.error);
        setPhase({ step: "form" });
        return;
      }

      setPhase({
        step: "done",
        name: firstName(fields.name),
        piece: fields.piece || undefined,
        viaWhatsApp: false,
      });
    } catch (error) {
      console.error(error);
      setFormError("Your upload didn't go through — check your connection and try again.");
      setPhase({ step: "form" });
    }
  };

  const close = () => dialogRef.current?.close();
  const sending = phase.step === "sending";

  return (
    <dialog
      ref={dialogRef}
      onClose={() => {
        onClose();
        reset();
      }}
      onCancel={(e) => {
        if (sending) e.preventDefault();
      }}
      aria-labelledby={`${id}-title`}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-none bg-ivory p-0 text-ink backdrop:bg-black/60 open:animate-in open:fade-in-0 open:slide-in-from-right-8 open:duration-300 sm:max-w-[34rem]"
    >
      <div className="flex min-h-full flex-col px-6 pt-20 pb-10 sm:px-10 sm:pt-24">
        {!sending && (
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-5 right-5 flex size-11 items-center justify-center rounded-full transition-colors hover:bg-ink/5 focus-visible:outline-1 focus-visible:outline-ink sm:top-7 sm:right-7"
          >
            <X className="size-5" strokeWidth={1.25} />
          </button>
        )}

        {phase.step === "done" ? (
          <Done phase={phase} titleId={`${id}-title`} onClose={close} />
        ) : (
          <>
            <p className={LABEL}>TESTIMONIALS</p>
            <h2
              id={`${id}-title`}
              className="mt-5 font-display text-[clamp(2.4rem,8vw,3rem)] leading-[1.02]"
            >
              Leave a testimonial.
            </h2>
            <p className="mt-5 max-w-[34ch] font-display text-[1.15rem] leading-snug text-ink/65">
              Have you worn KAYDEJ FITS? Share your photos and tell us about your
              experience — no account needed.
            </p>

            <form onSubmit={send} noValidate className="mt-10">
              <fieldset disabled={sending} className="flex flex-col gap-8">
                {isSupabaseConfigured && (
                  <MediaPicker
                    photos={photos}
                    videos={videos}
                    error={errors.photos ?? errors.videos}
                    onAdd={addFiles}
                    onRemovePhoto={removePhoto}
                    onRemoveVideo={removeVideo}
                  />
                )}

                <Field label="YOUR NAME *" error={errors.name}>
                  <input
                    name="name"
                    required
                    maxLength={80}
                    autoComplete="given-name"
                    aria-invalid={!!errors.name}
                    className={FIELD}
                    placeholder="e.g. Adebayo O."
                  />
                </Field>

                <div className="grid gap-8 sm:grid-cols-2 sm:gap-6">
                  <Field label="CITY" error={errors.location}>
                    <input
                      name="location"
                      maxLength={80}
                      autoComplete="address-level2"
                      className={FIELD}
                      placeholder="Lagos"
                    />
                  </Field>
                  <Field label="INSTAGRAM" error={errors.instagram}>
                    <input
                      name="instagram"
                      maxLength={31}
                      aria-invalid={!!errors.instagram}
                      className={FIELD}
                      placeholder="@handle"
                      autoCapitalize="none"
                      spellCheck={false}
                    />
                  </Field>
                </div>

                <Field label="THE PIECE YOU WORE" error={errors.piece}>
                  <select
                    name="piece"
                    defaultValue=""
                    className={`${FIELD} cursor-pointer appearance-none`}
                  >
                    <option value="">Choose a piece (optional)</option>
                    {pieces.map((piece) => (
                      <option key={piece} value={piece}>
                        {piece}
                      </option>
                    ))}
                    <option value="A bespoke piece">A bespoke piece</option>
                  </select>
                </Field>

                <Field label="YOUR TESTIMONIAL (OPTIONAL)" error={errors.story}>
                  <textarea
                    name="story"
                    rows={5}
                    maxLength={MAX_STORY}
                    aria-invalid={!!errors.story}
                    className={`${FIELD} field-sizing-content min-h-32 resize-none leading-snug`}
                    placeholder="The occasion, the fitting, how it felt to wear…"
                  />
                </Field>

                {!isSupabaseConfigured && (
                  <div className="border border-dashed border-ink/25 px-5 py-5">
                    <p className={LABEL}>PHOTOS</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink/60">
                      You&rsquo;ll attach these in WhatsApp in the next step.
                    </p>
                  </div>
                )}

                {/* Honeypot: hidden from people, irresistible to bots. */}
                <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
                  <label>
                    Website
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>

                <div>
                  <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink/70">
                    <input
                      type="checkbox"
                      name="consent"
                      required
                      aria-invalid={!!errors.consent}
                      className="mt-1 size-4 shrink-0 cursor-pointer accent-ink"
                    />
                    I&rsquo;m happy for KAYDEJ FITS to feature my photos and story on
                    its website.
                  </label>
                  {errors.consent && <FieldError>{errors.consent}</FieldError>}
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="border-l-2 border-[#9b3b2f] pl-4 text-sm text-[#9b3b2f]"
                  >
                    {formError}
                  </p>
                )}

                <div>
                  <button
                    type="submit"
                    className="group inline-flex min-h-13 w-full items-center justify-center gap-3 bg-ink px-8 text-[11px] tracking-[0.28em] text-ivory transition-colors duration-300 hover:bg-brown focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:cursor-wait disabled:opacity-85"
                  >
                    {sending ? (
                      <span aria-live="polite">{phase.label.toUpperCase()}…</span>
                    ) : (
                      <>
                        {!isSupabaseConfigured && (
                          <WhatsAppGlyph className="size-4 text-[#25D366]" />
                        )}
                        SEND TESTIMONIAL
                        <ArrowRight
                          className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
                          strokeWidth={1.25}
                        />
                      </>
                    )}
                  </button>
                  <p className="mt-4 text-center text-xs text-ink/60">
                    Every testimonial is reviewed before it appears.
                  </p>
                </div>
              </fieldset>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}

function firstName(name: string) {
  return name.split(/\s+/)[0] || name;
}

function Field({
  label,
  error,
  aside,
  children,
}: {
  label: string;
  error?: string;
  aside?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex justify-between">
        <span className={LABEL}>{label}</span>
        {aside && <span className="text-[11px] text-ink/60 tabular-nums">{aside}</span>}
      </span>
      {children}
      {error && <FieldError>{error}</FieldError>}
    </label>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return <span className="mt-1 text-xs text-[#9b3b2f]">{children}</span>;
}

function MediaPicker({
  photos,
  videos,
  error,
  onAdd,
  onRemovePhoto,
  onRemoveVideo,
}: {
  photos: Photo[];
  videos: Clip[];
  error?: string;
  onAdd: (files: FileList | null) => void;
  onRemovePhoto: (id: string) => void;
  onRemoveVideo: (id: string) => void;
}) {
  const remove =
    "absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-full bg-ivory/90 text-ink transition-colors hover:bg-ivory";
  return (
    <div>
      <p className="flex justify-between">
        <span className={LABEL}>YOUR PHOTOS &amp; VIDEOS *</span>
        <span className="text-[11px] text-ink/60 tabular-nums">
          {photos.length} / {MAX_PHOTOS} photos · {videos.length} / {MAX_VIDEOS} videos
        </span>
      </p>
      <ul className="mt-4 grid grid-cols-3 gap-2">
        {photos.map((photo, i) => (
          <li key={photo.id} className="relative aspect-[4/5] overflow-hidden bg-ink/5">
            {/* Local object-URL preview — next/image can't optimise these. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.preview} alt={`Photo ${i + 1}`} className="size-full object-cover" />
            {i === 0 && !photo.error && (
              <span className="absolute bottom-2 left-2 bg-ink/75 px-1.5 py-0.5 text-[11px] tracking-[0.25em] text-ivory">
                COVER
              </span>
            )}
            {photo.error && (
              <span className="absolute inset-0 flex items-center bg-ivory/90 p-2 text-[11px] leading-snug text-[#9b3b2f]">
                {photo.error}
              </span>
            )}
            <button
              type="button"
              onClick={() => onRemovePhoto(photo.id)}
              aria-label={`Remove photo ${i + 1}`}
              className={remove}
            >
              <X className="size-3.5" strokeWidth={1.5} />
            </button>
          </li>
        ))}
        {videos.map((clip, i) => (
          <li key={clip.id} className="relative aspect-[4/5] overflow-hidden bg-ink">
            <video
              src={`${clip.url}#t=0.1`}
              muted
              playsInline
              preload="metadata"
              className="size-full object-cover"
            />
            <span className="absolute bottom-2 left-2 bg-ink/75 px-1.5 py-0.5 text-[11px] tracking-[0.25em] text-ivory">
              VIDEO · {(clip.file.size / (1024 * 1024)).toFixed(0)} MB
            </span>
            <button
              type="button"
              onClick={() => onRemoveVideo(clip.id)}
              aria-label={`Remove video ${i + 1}`}
              className={remove}
            >
              <X className="size-3.5" strokeWidth={1.5} />
            </button>
          </li>
        ))}
        {(photos.length < MAX_PHOTOS || videos.length < MAX_VIDEOS) && (
          <li className="aspect-[4/5]">
            <label className="flex size-full cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-ink/30 px-2 text-center text-ink/60 transition-colors focus-within:border-ink hover:border-ink hover:text-ink">
              <Plus className="size-5" strokeWidth={1.25} />
              <span className="text-[11px] leading-relaxed tracking-[0.28em]">
                ADD PHOTOS OR VIDEOS
              </span>
              <input
                type="file"
                accept="image/*,video/mp4,video/quicktime,video/webm"
                multiple
                className="sr-only"
                onChange={(e) => {
                  onAdd(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </li>
        )}
      </ul>
      <p className="mt-3 text-xs leading-relaxed text-ink/60">
        Add at least one photo — the first is your cover. Videos are optional: up to {MAX_VIDEOS},
        45 MB each (MP4, MOV or WebM). We remove location data from photos; videos are shown as
        filmed, so please check nothing private is visible or audible.
      </p>
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}

function Done({
  phase,
  titleId,
  onClose,
}: {
  phase: Extract<Phase, { step: "done" }>;
  titleId: string;
  onClose: () => void;
}) {
  const { whatsappNumber } = useSiteSettings();
  return (
    <div className="my-auto">
      <p className={LABEL}>{phase.viaWhatsApp ? "ALMOST THERE" : "RECEIVED"}</p>
      <h2 id={titleId} className="mt-5 font-display text-[2.6rem] leading-[1.02]">
        Thank you, {phase.name}.
      </h2>
      <p className="mt-6 max-w-[36ch] font-display text-[1.15rem] leading-snug text-ink/70">
        {phase.viaWhatsApp
          ? "WhatsApp has opened with your testimonial. Attach your photos in the chat and press send — that's it."
          : "Your testimonial is with our team. We review every testimonial before it appears on the site."}
      </p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        {!phase.viaWhatsApp && (
          <a
            href={buildWhatsAppUrl(
              buildStoryNotificationMessage({ name: phase.name, piece: phase.piece }),
              whatsappNumber,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-3 bg-ink px-7 text-[11px] tracking-[0.26em] text-ivory transition-colors hover:bg-brown"
          >
            <WhatsAppGlyph className="size-4 text-[#25D366]" />
            LET US KNOW ON WHATSAPP
          </a>
        )}
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-12 items-center justify-center border border-ink/25 px-7 text-[11px] tracking-[0.26em] transition-colors hover:border-ink"
        >
          CLOSE
        </button>
      </div>
    </div>
  );
}
