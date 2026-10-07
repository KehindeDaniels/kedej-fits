"use client";

import { useActionState, useState } from "react";
import type { AdminCollection } from "@/lib/admin/catalogue";
import { uploadCataloguePhoto } from "@/lib/admin/upload-catalogue-photo";
import { slugify } from "@/lib/data/catalogue-utils";
import { generateCollectionDescription, generateCollectionTitle } from "@/lib/seo/copy";
import { catalogueMediaUrl } from "@/lib/supabase/env";
import { deleteCollection, saveCollection, type FormState } from "../catalogue-actions";
import { SeoFields, readForm } from "../seo-fields";
import { FIELD, LABEL, Notice, PRIMARY, SECONDARY, Toggle } from "../ui";

export function CollectionForm({
  collection,
  justCreated,
  siteUrl,
  locationLine,
}: {
  collection?: AdminCollection;
  justCreated?: boolean;
  siteUrl: string;
  locationLine: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCollection, {
    message: justCreated ? "Collection created." : undefined,
  });
  const [name, setName] = useState(collection?.name ?? "");
  const [slug, setSlug] = useState(collection?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(collection));
  const [heroPath, setHeroPath] = useState(collection?.heroImagePath ?? "");
  const [heroCutout, setHeroCutout] = useState(collection?.heroImageCutout ?? false);
  const [backdropPath, setBackdropPath] = useState(collection?.backdropPath ?? "");
  const [live, setLive] = useState<Record<string, string>>({});
  const generated = {
    name: live.name ?? name,
    tagline: live.tagline ?? collection?.tagline ?? "",
    description: live.description ?? collection?.description ?? "",
  };

  return (
    <>
      <form
        action={action}
        onInput={(e) => setLive(readForm(e.currentTarget))}
        className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {collection && <input type="hidden" name="id" value={collection.id} />}
        <input type="hidden" name="heroImagePath" value={heroPath} />
        <input type="hidden" name="backdropPath" value={backdropPath} />

        <fieldset disabled={pending} className="flex flex-col gap-8">
          <label className="flex flex-col gap-1">
            <span className={LABEL}>NAME *</span>
            <input
              name="name"
              required
              maxLength={60}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugEdited) setSlug(slugify(e.target.value));
              }}
              className={`${FIELD} font-display text-[1.4rem]`}
              placeholder="e.g. Agbada"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className={LABEL}>WEB ADDRESS</span>
            <span className="flex items-baseline gap-1 border-b border-ink/20 focus-within:border-ink">
              <span className="text-sm text-ink/40">/collections/</span>
              <input
                name="slug"
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(e.target.value);
                }}
                className="w-full bg-transparent py-2.5 text-[15px] focus:outline-none"
              />
            </span>
          </label>

          <label className="flex flex-col gap-1">
            <span className={LABEL}>TAGLINE</span>
            <input
              name="tagline"
              maxLength={120}
              defaultValue={collection?.tagline ?? ""}
              placeholder="Shown under the name on cards"
              className={FIELD}
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className={LABEL}>PAGE HEADLINE</span>
            <input
              name="headline"
              maxLength={120}
              defaultValue={collection?.headline ?? ""}
              placeholder="e.g. Modern Tailoring for the Modern Man."
              className={FIELD}
            />
          </label>

          <div className="grid gap-8 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className={LABEL}>ONE PIECE IS A…</span>
              <input
                name="singular"
                maxLength={40}
                defaultValue={collection?.singular ?? ""}
                placeholder="e.g. Suit"
                className={FIELD}
              />
              <span className="mt-1 text-xs text-ink/50">For “Let’s Create Your Perfect Suit.”</span>
            </label>
            <label className="flex flex-col gap-1">
              <span className={LABEL}>ORDER</span>
              <input
                name="sortOrder"
                type="number"
                min={0}
                max={999}
                defaultValue={collection?.sortOrder ?? 0}
                className={`${FIELD} tabular-nums`}
              />
              <span className="mt-1 text-xs text-ink/50">Lower numbers show first.</span>
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className={LABEL}>DESCRIPTION</span>
            <textarea
              name="description"
              maxLength={600}
              defaultValue={collection?.description ?? ""}
              className={`${FIELD} field-sizing-content min-h-24 resize-none leading-relaxed`}
            />
          </label>

          <Toggle
            name="featured"
            label="Show on the homepage"
            hint="Featured collections appear in “Distinct Styles. One Standard.”"
            defaultChecked={collection?.featured ?? false}
          />

          <SeoFields
            siteUrl={siteUrl}
            path={`/collections/${slugify(slug || name) || "…"}`}
            generatedTitle={generateCollectionTitle(generated)}
            generatedDescription={generateCollectionDescription(
              generated,
              locationLine,
              collection?.productCount,
            )}
            defaultTitle={collection?.seoTitle}
            defaultDescription={collection?.seoDescription}
            imageUrl={collection?.heroImageUrl ?? undefined}
            published={(collection?.productCount ?? 0) > 0}
          />

          <Notice state={state} />

          <div className="border-t border-ink/10 pt-8">
            <button type="submit" className={PRIMARY}>
              {pending ? "SAVING…" : collection ? "SAVE CHANGES" : "CREATE COLLECTION"}
            </button>
          </div>
        </fieldset>

        <div className="flex flex-col gap-10">
          <ImagePicker
            label="MAIN PHOTO"
            hint="A model wearing the collection, or a cut-out garment."
            path={heroPath}
            backdropPath={backdropPath}
            cutout={heroCutout}
            onChange={(path, transparent) => {
              setHeroPath(path);
              if (path) setHeroCutout(transparent);
            }}
          >
            {heroPath && (
              <div className="mt-4 flex flex-col gap-4">
                <label className="flex flex-col gap-1">
                  <span className={LABEL}>PHOTO DESCRIPTION</span>
                  <input
                    name="heroImageAlt"
                    defaultValue={collection?.heroImageAlt ?? ""}
                    placeholder="e.g. A man in a dark tailored suit"
                    className={FIELD}
                  />
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-[13px]">
                  <input
                    type="checkbox"
                    name="heroImageCutout"
                    checked={heroCutout}
                    onChange={(e) => setHeroCutout(e.target.checked)}
                    className="accent-ink"
                  />
                  Cut-out (no background) — shown over the backdrop
                </label>
                <label className="flex flex-col gap-1">
                  <span className={LABEL}>FOCUS POINT</span>
                  <select
                    name="heroImagePosition"
                    defaultValue={collection?.heroImagePosition ?? ""}
                    className={`${FIELD} cursor-pointer`}
                  >
                    <option value="">Centre</option>
                    <option value="50% 0%">Top (keep the head in frame)</option>
                    <option value="50% 100%">Bottom</option>
                  </select>
                </label>
              </div>
            )}
          </ImagePicker>

          <ImagePicker
            label="BACKDROP"
            hint="Optional scene behind the photo — a wall, a room, warm light."
            path={backdropPath}
            onChange={(path) => setBackdropPath(path)}
          />
        </div>
      </form>

      {collection && <DeleteCollection collection={collection} />}
    </>
  );
}

function ImagePicker({
  label,
  hint,
  path,
  backdropPath,
  cutout,
  onChange,
  children,
}: {
  label: string;
  hint: string;
  path: string;
  backdropPath?: string;
  cutout?: boolean;
  onChange: (path: string, transparent: boolean) => void;
  children?: React.ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const photo = await uploadCataloguePhoto(file, "collections");
      onChange(photo.path, photo.transparent);
    } catch {
      setError("That photo didn't upload — try a JPEG, PNG or WebP.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <p className={LABEL}>{label}</p>
      <p className="mt-1 text-xs text-ink/50">{hint}</p>
      <div className="relative mt-4 aspect-[7/5] overflow-hidden bg-[radial-gradient(120%_90%_at_70%_20%,#4a3a2c_0%,#241b14_55%,#120d09_100%)]">
        {backdropPath && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={catalogueMediaUrl(backdropPath)} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        {path ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={catalogueMediaUrl(path)}
            alt=""
            className={`absolute inset-0 size-full ${cutout ? "object-contain object-bottom p-[6%] pb-0" : "object-cover object-top"}`}
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-xs text-ivory/50">
            No photo
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className={`${SECONDARY} cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
          {busy ? "UPLOADING…" : path ? "REPLACE" : "UPLOAD"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              void pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {path && (
          <button type="button" onClick={() => onChange("", false)} className="text-xs text-[#9b3b2f] hover:underline">
            Remove
          </button>
        )}
        <span className="text-xs text-ink/45">Changes apply when you save.</span>
      </div>
      {error && <p className="mt-2 text-sm text-[#9b3b2f]">{error}</p>}
      {children}
    </section>
  );
}

function DeleteCollection({ collection }: { collection: AdminCollection }) {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteCollection, {});
  const [confirm, setConfirm] = useState(false);
  return (
    <form action={action} className="mt-16 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-8">
      <input type="hidden" name="id" value={collection.id} />
      {collection.productCount > 0 ? (
        <p className="text-xs text-ink/55">
          To delete this collection, first move or delete its {collection.productCount} piece
          {collection.productCount === 1 ? "" : "s"}.
        </p>
      ) : confirm ? (
        <>
          <span className="text-xs text-ink/60">Deletes the collection and its photos for good.</span>
          <button type="submit" disabled={pending} className={`${PRIMARY} bg-[#9b3b2f] hover:bg-[#82301f]`}>
            CONFIRM DELETE
          </button>
          <button type="button" onClick={() => setConfirm(false)} className="text-xs text-ink/60 hover:underline">
            Cancel
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setConfirm(true)} className={`${SECONDARY} text-[#9b3b2f]`}>
          DELETE COLLECTION
        </button>
      )}
      <Notice state={state} />
    </form>
  );
}
