"use client";

import { useActionState, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { AdminProduct } from "@/lib/admin/catalogue";
import { uploadCataloguePhoto } from "@/lib/admin/upload-catalogue-photo";
import { slugify } from "@/lib/data/catalogue-utils";
import { generateProductDescription, generateProductTitle } from "@/lib/seo/copy";
import {
  formatNaira,
  garmentsPrice,
  isTierId,
  type RateCard,
  type RateCardItem,
} from "@/lib/pricing";
import {
  addProductMedia,
  deleteProduct,
  saveProduct,
  type FormState,
} from "../catalogue-actions";
import { SeoFields, readForm } from "../seo-fields";
import { FIELD, LABEL, Notice, PRIMARY, SECONDARY, Toggle } from "../ui";
import { CustomPriceField } from "./custom-price-field";

/** Starting lists for a new piece — edit freely per piece. */
const DEFAULT_OPTIONS = {
  fabrics: ["Premium Cotton", "Italian Wool", "Silk Blend", "Help me choose"],
  colours: ["Black", "Ivory", "Brown", "Navy", "Something else"],
  sizes: ["Made to measure", "S", "M", "L", "XL", "XXL"],
};

const OPTION_FIELDS = [
  ["fabrics", "FABRICS"],
  ["colours", "COLOURS"],
  ["sizes", "SIZES"],
] as const;

const MEDIA_TYPES = [
  ["hero", "Main"],
  ["gallery", "Gallery"],
  ["detail", "Detail"],
  ["fabric", "Fabric"],
  ["model", "On a model"],
] as const;

export function ProductForm({
  product,
  collections,
  justCreated,
  siteUrl,
  locationLine,
  rateCard,
}: {
  rateCard: RateCard;
  product?: AdminProduct;
  collections: { id: string; name: string; slug: string; singular: string | null }[];
  justCreated?: boolean;
  siteUrl: string;
  locationLine: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, {
    message: justCreated ? "Piece created — now add its photos." : undefined,
  });
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(product));
  // Everything the generated SEO copy is written from, kept current as the form is edited.
  const [live, setLive] = useState<Record<string, string>>({});
  const collection = collections.find((c) => c.id === (live.collectionId ?? product?.collectionId));
  const price = Number((live.price ?? product?.price ?? "").toString().replace(/[₦,\s]/g, ""));
  const generated = {
    name: live.name ?? name,
    description: live.description ?? product?.description ?? "",
    price: price || null,
    fabrics: (live.fabrics ?? (product?.fabrics ?? DEFAULT_OPTIONS.fabrics).join("\n")).split(/[\n\r,]+/),
    collection: { name: collection?.name ?? "Collection", singular: collection?.singular },
  };
  const mainPhoto = product?.media[0];

  return (
    <form
      action={action}
      onInput={(e) => setLive(readForm(e.currentTarget))}
      className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {product && <input type="hidden" name="id" value={product.id} />}

      <fieldset disabled={pending} className="flex flex-col gap-8">
        <label className="flex flex-col gap-1">
          <span className={LABEL}>NAME *</span>
          <input
            name="name"
            required
            maxLength={80}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slugEdited) setSlug(slugify(e.target.value));
            }}
            className={`${FIELD} font-display text-[1.4rem]`}
            placeholder="e.g. Midnight Executive Suit"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className={LABEL}>WEB ADDRESS</span>
          <span className="flex items-baseline gap-1 border-b border-ink/20 focus-within:border-ink">
            <span className="text-sm text-ink/40">/collections/…/</span>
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

        <div className="grid gap-8 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className={LABEL}>COLLECTION *</span>
            <select
              name="collectionId"
              required
              defaultValue={product?.collectionId ?? ""}
              className={`${FIELD} cursor-pointer`}
            >
              <option value="" disabled>
                Choose…
              </option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className={LABEL}>FIXED PRICE (₦)</span>
            <input
              name="price"
              inputMode="numeric"
              defaultValue={product?.price ?? ""}
              placeholder="Only if not priced from the rate card"
              className={`${FIELD} tabular-nums`}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className={LABEL}>DESCRIPTION</span>
          <textarea
            name="description"
            maxLength={2000}
            defaultValue={product?.description ?? ""}
            className={`${FIELD} field-sizing-content min-h-28 resize-none leading-relaxed`}
            placeholder="The cut, the cloth, the occasion it's made for."
          />
        </label>

        <PricingFields rateCard={rateCard} product={product} />

        <section aria-labelledby="options-heading" className="flex flex-col gap-4">
          <div>
            <h2 id="options-heading" className={LABEL}>
              OPTIONS ON THE PRODUCT PAGE
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink/50">
              One choice per line. The first is pre-selected. Leave a list empty to hide that
              choice for this piece.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {OPTION_FIELDS.map(([key, label]) => (
              <label key={key} className="flex flex-col gap-1">
                <span className="text-[10px] tracking-[0.25em] text-ink/45">{label}</span>
                <textarea
                  name={key}
                  defaultValue={(product?.[key] ?? DEFAULT_OPTIONS[key]).join("\n")}
                  rows={6}
                  className="field-sizing-content min-h-36 resize-none border border-ink/15 bg-transparent px-3 py-2 text-[14px] leading-relaxed focus:border-ink focus:outline-none"
                />
              </label>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-4">
          <Toggle
            name="available"
            label="Show on the site"
            hint="Untick to hide this piece without deleting it."
            defaultChecked={product?.available ?? true}
          />
          <Toggle
            name="featured"
            label="Featured on the homepage"
            hint="Appears in “Handpicked for You”."
            defaultChecked={product?.featured ?? false}
          />
          <Toggle
            name="whatsappEnabled"
            label="Show the WhatsApp button"
            defaultChecked={product?.whatsappEnabled ?? true}
          />
        </div>

        <SeoFields
          siteUrl={siteUrl}
          path={`/collections/${collection?.slug ?? "…"}/${slugify(slug || name) || "…"}`}
          generatedTitle={generateProductTitle(generated)}
          generatedDescription={generateProductDescription(generated, locationLine)}
          defaultTitle={product?.seoTitle}
          defaultDescription={product?.seoDescription}
          imageUrl={mainPhoto?.url}
          published={Object.keys(live).length > 0 ? live.available === "on" : (product?.available ?? true)}
        />

        <Notice state={state} />

        <div className="flex flex-wrap gap-3 border-t border-ink/10 pt-8">
          <button type="submit" className={PRIMARY}>
            {pending ? "SAVING…" : product ? "SAVE CHANGES" : "CREATE PIECE"}
          </button>
        </div>
      </fieldset>

      <div>
        {product ? (
          <PhotoManager product={product} disabled={pending} />
        ) : (
          <div className="border border-dashed border-ink/25 p-8 text-sm leading-relaxed text-ink/60">
            Create the piece first — you can add its photos straight after.
          </div>
        )}
      </div>
    </form>
  );
}

function ToggleChip({
  name,
  value,
  checked,
  onChange,
  children,
  single = false,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  /** One choice only (radio) instead of any number (checkbox). */
  single?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 border border-ink/15 px-3 py-2 text-[13px] transition-colors has-checked:border-ink has-checked:bg-ink has-checked:text-ivory has-focus-visible:outline-1 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink hover:border-ink/50">
      <input
        type={single ? "radio" : "checkbox"}
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      {children}
    </label>
  );
}

/**
 * Which rate-card garments the piece is made of, the tiers it's offered in
 * and its optional add-ons. Its price then comes from the rate card.
 */
function PricingFields({ rateCard, product }: { rateCard: RateCard; product?: AdminProduct }) {
  const [garments, setGarments] = useState<string[]>(product?.garments ?? []);
  // One design, one tier: the photo, the tier and the price describe the same
  // garment. Pieces saved before this rule may still hold several — the
  // editor then has to pick one.
  const [tier, setTier] = useState<string>(product?.tiers.length === 1 ? product.tiers[0] : "");
  const legacyTiers = product && product.garments.length > 0 && product.tiers.length > 1;
  const [addOns, setAddOns] = useState<string[]>(product?.addOns ?? []);
  const [customPrice, setCustomPrice] = useState(product?.customPrice?.toString() ?? "");
  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  if (rateCard.items.length === 0) {
    return (
      <p className="border-l-2 border-gold pl-4 text-sm leading-relaxed text-ink/70">
        The rate card isn&rsquo;t set up yet — apply the pricing migration, then link this piece to
        it here. Until then the fixed price above is used.
      </p>
    );
  }

  const chosen = garments
    .map((s) => rateCard.items.find((i) => i.slug === s))
    .filter((i): i is RateCardItem => Boolean(i));

  return (
    <section aria-labelledby="pricing-heading" className="flex flex-col gap-6">
      <div>
        <h2 id="pricing-heading" className={LABEL}>
          PRICING FROM THE RATE CARD
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-ink/50">
          Choose what the piece is made of — e.g. a three-piece suit is Suit + Waistcoat — and
          the tier it is made in. Its price comes from the{" "}
          <a href="/admin/pricing" className="underline underline-offset-2 hover:text-ink">
            rate card
          </a>
          . Choose none to use the fixed price instead.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[10px] tracking-[0.25em] text-ink/45">MADE OF</span>
        <div className="flex flex-wrap gap-2">
          {rateCard.items.map((i) => (
            <ToggleChip
              key={i.slug}
              name="garments"
              value={i.slug}
              checked={garments.includes(i.slug)}
              onChange={() => toggle(garments, setGarments, i.slug)}
            >
              {i.name}
            </ToggleChip>
          ))}
        </div>
      </div>

      {chosen.length > 0 && (
        <>
          <div className="flex flex-col gap-2">
            <span className="text-[10px] tracking-[0.25em] text-ink/45">TIER (ONE PER DESIGN)</span>
            <p className="text-xs leading-relaxed text-ink/50">
              The tier this design is made in — its photo should show that standard. For the same
              style in another tier, add it as a separate piece with its own photo. Both prices
              below are offered on the piece: with our fabric, and sewing only with the
              customer&rsquo;s fabric.
            </p>
            {legacyTiers && !tier && (
              <p className="border-l-2 border-gold pl-3 text-xs leading-relaxed text-ink/70">
                This piece is still offered in{" "}
                {product.tiers.length === 3 ? "all three tiers" : `${product.tiers.length} tiers`}.
                Choose the one it is made in.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {rateCard.tiers.map((t) => {
                const full = garmentsPrice(chosen, t.id, "full");
                const sewing = garmentsPrice(chosen, t.id, "sewing");
                if (full == null && sewing == null) return null;
                return (
                  <ToggleChip
                    key={t.id}
                    single
                    name="tiers"
                    value={t.id}
                    checked={tier === t.id}
                    onChange={() => setTier(t.id)}
                  >
                    {t.name}
                    <span className="tabular-nums opacity-70">
                      {full != null ? formatNaira(full) : "—"}
                      {sewing != null && ` · own fabric ${formatNaira(sewing)}`}
                    </span>
                  </ToggleChip>
                );
              })}
            </div>
            <div className="mt-4">
              <CustomPriceField
                name="customPrice"
                garments={chosen}
                tier={isTierId(tier) ? tier : undefined}
                value={customPrice}
                onChange={setCustomPrice}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] tracking-[0.25em] text-ink/45">
              COMPLETE THE LOOK (OPTIONAL ADD-ONS)
            </span>
            <div className="flex flex-wrap gap-2">
              {rateCard.items
                .filter((i) => !garments.includes(i.slug))
                .map((i) => (
                  <ToggleChip
                    key={i.slug}
                    name="addOns"
                    value={i.slug}
                    checked={addOns.includes(i.slug)}
                    onChange={() => toggle(addOns, setAddOns, i.slug)}
                  >
                    {i.name}
                  </ToggleChip>
                ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function PhotoManager({ product, disabled }: { product: AdminProduct; disabled: boolean }) {
  const router = useRouter();
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    try {
      for (const [i, file] of list.entries()) {
        setUploading(`Uploading ${i + 1} of ${list.length}…`);
        const photo = await uploadCataloguePhoto(file, "products");
        const saved = await addProductMedia({
          productId: product.id,
          path: photo.path,
          width: photo.width,
          height: photo.height,
          cutout: photo.transparent,
        });
        if (!saved.ok) throw new Error("save");
      }
      router.refresh();
    } catch {
      setError("A photo didn't upload — check it's a JPEG, PNG or WebP and try again.");
    } finally {
      setUploading(null);
    }
  };

  return (
    <section aria-labelledby="photos-heading">
      <div className="flex items-baseline justify-between">
        <h2 id="photos-heading" className={LABEL}>
          PHOTOS ({product.media.length})
        </h2>
        <span className="text-xs text-ink/50">Order 1 is the main photo</span>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {product.media.map((m, i) => (
          <li key={m.id} className="flex flex-col gap-2.5">
            <div className="relative aspect-[4/5] overflow-hidden bg-[radial-gradient(110%_85%_at_50%_18%,#c4b39c_0%,#9a8670_42%,#5b4a3b_100%)]">
              {/* Storage URL preview — not routed through next/image. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.url}
                alt=""
                className={`size-full ${m.cutout ? "object-contain object-bottom p-[6%] pb-0" : "object-cover object-top"}`}
              />
              {i === 0 && (
                <span className="absolute top-2 left-2 bg-ink/75 px-1.5 py-0.5 text-[8px] tracking-[0.25em] text-ivory">
                  MAIN
                </span>
              )}
            </div>
            <fieldset disabled={disabled} className="flex flex-col gap-2 text-[13px]">
              <label className="flex items-center gap-2 text-ink/70">
                Order
                <select
                  name={`order:${m.id}`}
                  defaultValue={i}
                  className="cursor-pointer border-b border-ink/20 bg-transparent focus:border-ink focus:outline-none"
                >
                  {product.media.map((_, n) => (
                    <option key={n} value={n}>
                      {n + 1}
                    </option>
                  ))}
                </select>
              </label>
              <select
                name={`type:${m.id}`}
                defaultValue={m.type}
                aria-label="Photo type"
                className="cursor-pointer border-b border-ink/20 bg-transparent py-0.5 focus:border-ink focus:outline-none"
              >
                {MEDIA_TYPES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                name={`alt:${m.id}`}
                defaultValue={m.alt}
                placeholder="Describe the photo"
                aria-label="Photo description"
                className="border-b border-ink/20 bg-transparent py-0.5 focus:border-ink focus:outline-none"
              />
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" name={`cutout:${m.id}`} defaultChecked={m.cutout} className="accent-ink" />
                Cut-out (no background)
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-[#9b3b2f]">
                <input type="checkbox" name="removeMedia" value={m.id} className="accent-[#9b3b2f]" />
                Remove on save
              </label>
            </fieldset>
          </li>
        ))}

        <li className="aspect-[4/5]">
          <label
            className={`flex size-full cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-ink/30 p-4 text-center text-ink/60 transition-colors focus-within:border-ink hover:border-ink hover:text-ink ${uploading ? "pointer-events-none opacity-60" : ""}`}
          >
            <span className="text-2xl leading-none">+</span>
            <span className="text-[9px] tracking-[0.28em]">{uploading ?? "ADD PHOTOS"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              disabled={Boolean(uploading)}
              onChange={(e) => {
                void upload(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </li>
      </ul>
      <p className="mt-3 text-xs leading-relaxed text-ink/50">
        Photos upload straight away. Transparent PNGs are detected as cut-outs and shown on the
        studio backdrop. Changes to order, type and removal apply when you press Save.
      </p>
      {error && <p className="mt-3 text-sm text-[#9b3b2f]">{error}</p>}
    </section>
  );
}

export function DeleteProductButton({ id }: { id: string }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <form action={deleteProduct} className="flex items-center gap-3">
      <input type="hidden" name="id" value={id} />
      {confirm ? (
        <>
          <span className="text-xs text-ink/60">Deletes the piece and its photos for good.</span>
          <button type="submit" className={`${PRIMARY} bg-[#9b3b2f] hover:bg-[#82301f]`}>
            CONFIRM DELETE
          </button>
          <button type="button" onClick={() => setConfirm(false)} className="text-xs text-ink/60 hover:underline">
            Cancel
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setConfirm(true)} className={`${SECONDARY} text-[#9b3b2f]`}>
          DELETE PIECE
        </button>
      )}
    </form>
  );
}
