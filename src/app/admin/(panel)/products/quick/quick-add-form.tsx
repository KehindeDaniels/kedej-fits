"use client";

import Link from "next/link";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { uploadCataloguePhoto } from "@/lib/admin/upload-catalogue-photo";
import { defaultOutfitFor, outfitKey, type Outfit } from "@/lib/admin/catalogue-defaults";
import { customPriceRange, formatNaira, garmentsPrice, type RateCard, type TierId } from "@/lib/pricing";
import { discardCatalogueUploads, quickAddProduct } from "../../catalogue-actions";
import { FIELD, LABEL, Notice, PRIMARY, SECONDARY } from "../../ui";
import { CustomPriceField, parseNaira } from "../custom-price-field";

interface Photo {
  key: string;
  preview: string;
  status: "uploading" | "ready" | "failed";
  path?: string;
  width?: number;
  height?: number;
  cutout?: boolean;
}

type Collection = { id: string; name: string; slug: string };

/**
 * Quick add: everything a new piece needs, nothing it doesn't. Photos upload
 * as soon as they're chosen, so by the time the name and tier are filled in
 * the piece is ready to publish.
 */
export function QuickAddForm({
  collections,
  rateCard,
  outfits,
}: {
  collections: Collection[];
  rateCard: RateCard;
  outfits: Outfit[];
}) {
  const recommendedTier = (rateCard.tiers.find((t) => t.featured) ?? rateCard.tiers[0])?.id;
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [name, setName] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [outfit, setOutfit] = useState("");
  const [outfitChosen, setOutfitChosen] = useState(false);
  const [tier, setTier] = useState<TierId | "">(recommendedTier ?? "");
  const [colour, setColour] = useState("");
  const [description, setDescription] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [featured, setFeatured] = useState(false);
  const [error, setError] = useState<string>();
  const [published, setPublished] = useState<{ id: string; href: string; name: string }>();
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  const garments = outfits.find((o) => outfitKey(o) === outfit)?.garments ?? [];
  const items = garments
    .map((slug) => rateCard.items.find((i) => i.slug === slug))
    .filter((i) => i !== undefined);
  const priceFor = (t: TierId) => garmentsPrice(items, t, "full") ?? garmentsPrice(items, t, "sewing");
  // Only counts while the field is showing: a price typed for another outfit
  // or tier must never be sent once the field has gone.
  const customShown = !!tier && items.length > 0 && customPriceRange(items, tier) !== undefined;
  const custom = customShown ? parseNaira(customPrice) : undefined;
  const price = tier ? (custom ?? priceFor(tier)) : undefined;
  const uploading = photos.some((p) => p.status === "uploading");
  const ready = photos.filter((p) => p.status === "ready");

  const update = (key: string, patch: Partial<Photo>) =>
    setPhotos((list) => list.map((p) => (p.key === key ? { ...p, ...patch } : p)));

  const addFiles = (files: FileList | null) => {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"));
    const added = list.map((file) => ({
      file,
      photo: { key: crypto.randomUUID(), preview: URL.createObjectURL(file), status: "uploading" as const },
    }));
    setPhotos((current) => [...current, ...added.map((a) => a.photo)]);
    for (const { file, photo } of added) {
      uploadCataloguePhoto(file, "products")
        .then((up) =>
          update(photo.key, { status: "ready", path: up.path, width: up.width, height: up.height, cutout: up.transparent }),
        )
        .catch(() => update(photo.key, { status: "failed" }));
    }
  };

  const removePhoto = (photo: Photo) => {
    setPhotos((list) => list.filter((p) => p.key !== photo.key));
    URL.revokeObjectURL(photo.preview);
    if (photo.path) void discardCatalogueUploads([photo.path]);
  };

  const makeMain = (photo: Photo) =>
    setPhotos((list) => [photo, ...list.filter((p) => p.key !== photo.key)]);

  const chooseCollection = (c: Collection) => {
    setCollectionId(c.id);
    // Suits → Suit, Agbada → Agbada… until the owner picks something else.
    if (!outfitChosen) {
      const guess = defaultOutfitFor(c.slug, outfits);
      setOutfit(guess ? outfitKey(guess) : "");
    }
  };

  const missing = [
    ready.length === 0 && "a photo",
    !name.trim() && "a name",
    !collectionId && "a collection",
    garments.length === 0 && "what it is",
    !tier && "a tier",
  ].filter(Boolean) as string[];
  const customInvalid = customShown && customPrice.trim() !== "" && custom === undefined;

  const publish = () => {
    setError(undefined);
    if (missing.length > 0 || !tier) return setError(`Still needed: ${missing.join(", ")}.`);
    if (uploading) return setError("Wait for the photos to finish uploading.");
    if (customInvalid) return setError("Enter the custom price as a number, e.g. 185000.");
    startTransition(async () => {
      const result = await quickAddProduct({
        name,
        collectionId,
        garments,
        tier,
        colour,
        description,
        featured,
        customPrice: custom ?? null,
        photos: ready.map((p) => ({ path: p.path!, width: p.width!, height: p.height!, cutout: Boolean(p.cutout) })),
      });
      if (!result.ok) return setError(result.error);
      photos.forEach((p) => URL.revokeObjectURL(p.preview));
      setPublished(result);
      window.scrollTo({ top: 0 });
    });
  };

  const reset = () => {
    setPublished(undefined);
    setPhotos([]);
    setName("");
    setColour("");
    setDescription("");
    setCustomPrice("");
    setFeatured(false);
    setOutfitChosen(false);
    setError(undefined);
    // Collection, outfit and tier stay — pieces are usually added in batches.
  };

  if (published) {
    return (
      <div className="mt-10 max-w-xl border-l-2 border-gold pl-6">
        <p className={LABEL}>PUBLISHED</p>
        <p className="mt-3 font-display text-[2rem] leading-tight">{published.name} is live.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className={PRIMARY}>
            + ADD ANOTHER
          </button>
          <a href={published.href} target="_blank" rel="noreferrer" className={SECONDARY}>
            VIEW ON SITE ↗
          </a>
          <Link href={`/admin/products/${published.id}`} className={SECONDARY}>
            EDIT ALL DETAILS
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-10 grid max-w-3xl gap-12">
      <Step n={1} title="PHOTOS" hint="The first photo is the main one. Tap a photo to make it the main one.">
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {photos.map((p, i) => (
            <li key={p.key} className="relative aspect-[4/5] overflow-hidden bg-ink/5">
              <button
                type="button"
                onClick={() => makeMain(p)}
                aria-label={i === 0 ? "Main photo" : "Make this the main photo"}
                className="block size-full"
              >
                {/* Local preview of the chosen file. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.preview}
                  alt=""
                  className={`size-full object-cover object-top ${p.status === "uploading" ? "opacity-50" : ""}`}
                />
              </button>
              {i === 0 && (
                <span className="pointer-events-none absolute top-1.5 left-1.5 bg-ink/80 px-1.5 py-0.5 text-[8px] tracking-[0.25em] text-ivory">
                  MAIN
                </span>
              )}
              {p.status !== "ready" && (
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-ink/75 py-1 text-center text-[9px] tracking-[0.2em] text-ivory">
                  {p.status === "uploading" ? "UPLOADING…" : "FAILED — REMOVE"}
                </span>
              )}
              <button
                type="button"
                onClick={() => removePhoto(p)}
                aria-label="Remove photo"
                className="absolute top-1 right-1 flex size-8 items-center justify-center rounded-full bg-ivory/90 text-ink hover:bg-ivory"
              >
                ×
              </button>
            </li>
          ))}
          <li className="aspect-[4/5]">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="flex size-full flex-col items-center justify-center gap-2 border border-dashed border-ink/30 text-ink/60 transition-colors hover:border-ink hover:text-ink"
            >
              <span className="text-2xl leading-none">+</span>
              <span className="text-[9px] tracking-[0.28em]">ADD PHOTOS</span>
            </button>
          </li>
        </ul>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </Step>

      <Step n={2} title="NAME">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          placeholder="e.g. Royal Blue Aso-Oke"
          className={`${FIELD} font-display text-[1.4rem]`}
        />
      </Step>

      <Step n={3} title="COLLECTION">
        <Chips>
          {collections.map((c) => (
            <Chip key={c.id} selected={collectionId === c.id} onClick={() => chooseCollection(c)}>
              {c.name}
            </Chip>
          ))}
        </Chips>
      </Step>

      <Step n={4} title="WHAT IS IT?" hint="This sets the price from your rate card.">
        <Chips>
          {outfits.map((o) => (
            <Chip
              key={outfitKey(o)}
              selected={outfit === outfitKey(o)}
              onClick={() => {
                setOutfit(outfitKey(o));
                setOutfitChosen(true);
              }}
            >
              {o.label}
            </Chip>
          ))}
        </Chips>
      </Step>

      <Step n={5} title="TIER" hint="The standard this piece is made in — the photo should show it.">
        <div className="grid gap-3 sm:grid-cols-3">
          {rateCard.tiers.map((t) => {
            const p = garments.length > 0 ? priceFor(t.id) : undefined;
            const offered = garments.length === 0 || p !== undefined;
            return (
              <button
                key={t.id}
                type="button"
                disabled={!offered}
                aria-pressed={tier === t.id}
                onClick={() => setTier(t.id)}
                className={`flex flex-col items-start gap-1 border px-5 py-4 text-left transition-colors disabled:opacity-35 ${
                  tier === t.id ? "border-ink bg-ink text-ivory" : "border-ink/15 hover:border-ink/50"
                }`}
              >
                <span className="font-display text-xl">{t.name}</span>
                <span className="text-[13px] tabular-nums opacity-70">
                  {garments.length === 0 ? t.tagline : p !== undefined ? formatNaira(p) : "Not on the rate card"}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-6">
          <CustomPriceField
            garments={items}
            tier={tier || undefined}
            value={customPrice}
            onChange={setCustomPrice}
          />
        </div>
      </Step>

      <details className="group border-t border-ink/10 pt-6">
        <summary className="cursor-pointer list-none text-[11px] tracking-[0.24em] text-ink/60 hover:text-ink">
          <span className="group-open:hidden">+ ADD A DESCRIPTION OR COLOUR (OPTIONAL)</span>
          <span className="hidden group-open:inline">− OPTIONAL DETAILS</span>
        </summary>
        <div className="mt-6 grid gap-8">
          <label className="flex flex-col gap-1">
            <span className={LABEL}>ONE LINE ABOUT IT</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              placeholder="The cloth, the embroidery, the occasion it's made for."
              className={`${FIELD} field-sizing-content min-h-20 resize-none leading-relaxed`}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className={LABEL}>COLOUR IN THE PHOTO</span>
            <input
              value={colour}
              onChange={(e) => setColour(e.target.value)}
              maxLength={40}
              placeholder="e.g. Royal blue"
              className={FIELD}
            />
          </label>
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="size-4 cursor-pointer accent-ink"
            />
            <span className="text-[15px]">Show on the homepage</span>
          </label>
        </div>
      </details>

      <div className="sticky bottom-0 -mx-6 flex flex-col gap-4 border-t border-ink/10 bg-[#f7f5f0]/95 px-6 py-5 backdrop-blur sm:mx-0 sm:px-0">
        <Notice state={{ error }} />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-ink/60">
            {price !== undefined && tier ? (
              <>
                <span className="font-display text-xl text-ink tabular-nums">{formatNaira(price)}</span>
                <span className="ml-2">{rateCard.tiers.find((t) => t.id === tier)?.name} · {custom !== undefined ? "custom price" : "from the rate card"}</span>
              </>
            ) : missing.length > 0 ? (
              `Still needed: ${missing.join(", ")}`
            ) : null}
          </p>
          <button type="button" onClick={publish} disabled={pending} className={PRIMARY}>
            {pending ? "PUBLISHING…" : uploading ? "UPLOADING PHOTOS…" : "PUBLISH"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className={LABEL}>
          <span className="mr-3 text-ink/35 tabular-nums">0{n}</span>
          {title}
        </h2>
        {hint && <p className="mt-1 text-xs leading-relaxed text-ink/50">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Chips({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-2">{children}</div>;
}

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-11 border px-4 text-[14px] transition-colors ${
        selected ? "border-ink bg-ink text-ivory" : "border-ink/15 hover:border-ink/50"
      }`}
    >
      {children}
    </button>
  );
}
