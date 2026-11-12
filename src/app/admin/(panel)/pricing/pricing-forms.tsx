"use client";

import { useActionState } from "react";
import { TIER_IDS, type PriceTier, type RateCardItem } from "@/lib/pricing";
import type { FormState } from "../catalogue-actions";
import { FIELD, Notice, PRIMARY } from "../ui";
import { saveRateCard, saveTiers } from "./actions";

const SMALL = "text-[10px] tracking-[0.25em] text-ink/45";
const CELL =
  "w-full min-w-0 border-b border-ink/20 bg-transparent py-1.5 text-[14px] tabular-nums placeholder:text-ink/25 focus:border-ink focus:outline-none";

export function TiersForm({ tiers }: { tiers: PriceTier[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveTiers, {});
  const featured = tiers.find((t) => t.featured)?.id ?? "";

  return (
    <form action={action} className="mt-6">
      <fieldset disabled={pending} className="flex flex-col gap-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {tiers.map((t) => (
            <div key={t.id} className="flex flex-col gap-5 border border-ink/15 bg-ivory/60 p-6">
              <label className="flex flex-col gap-1">
                <span className={SMALL}>NAME</span>
                <input name={`${t.id}:name`} defaultValue={t.name} maxLength={30} required className={`${FIELD} font-display text-[1.4rem]`} />
              </label>
              <label className="flex flex-col gap-1">
                <span className={SMALL}>TAGLINE</span>
                <input name={`${t.id}:tagline`} defaultValue={t.tagline} maxLength={60} className={FIELD} />
              </label>
              <label className="flex flex-col gap-1">
                <span className={SMALL}>WHAT THIS TIER IS</span>
                <textarea
                  name={`${t.id}:description`}
                  defaultValue={t.description}
                  maxLength={400}
                  rows={3}
                  placeholder="e.g. Our standard cloth, cut and finished cleanly."
                  className={`${FIELD} field-sizing-content min-h-20 resize-none leading-relaxed`}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className={SMALL}>INCLUDED (ONE PER LINE)</span>
                <textarea
                  name={`${t.id}:inclusions`}
                  defaultValue={t.inclusions.join("\n")}
                  rows={4}
                  placeholder={"e.g. 2 fittings\nHand-finished buttonholes"}
                  className="field-sizing-content min-h-24 resize-none border border-ink/15 bg-transparent px-3 py-2 text-[14px] leading-relaxed focus:border-ink focus:outline-none"
                />
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-[14px]">
                <input type="radio" name="featured" value={t.id} defaultChecked={featured === t.id} className="accent-ink" />
                Recommend this tier
              </label>
            </div>
          ))}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink/60">
          <input type="radio" name="featured" value="" defaultChecked={featured === ""} className="accent-ink" />
          Recommend none
        </label>
        <Notice state={state} />
        <div>
          <button type="submit" className={PRIMARY}>
            {pending ? "SAVING…" : "SAVE TIERS"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}

function RowFields({
  prefix,
  item,
  tiers,
}: {
  prefix: string;
  item?: RateCardItem;
  tiers: PriceTier[];
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_4rem]">
        <label className="flex flex-col gap-1">
          <span className={SMALL}>GARMENT</span>
          <input
            name={`${prefix}:name`}
            defaultValue={item?.name}
            maxLength={60}
            placeholder={item ? undefined : "Add a garment, e.g. Cap"}
            className={`${FIELD} font-display text-[1.2rem]`}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className={SMALL}>SECTION</span>
          <input name={`${prefix}:section`} defaultValue={item?.section} maxLength={40} placeholder="e.g. Native" className={FIELD} />
        </label>
        <label className="flex flex-col gap-1">
          <span className={SMALL}>ORDER</span>
          <input name={`${prefix}:sort`} defaultValue={item?.sortOrder ?? 99} inputMode="numeric" className={FIELD} />
        </label>
      </div>
      <label className="mt-4 flex flex-col gap-1">
        <span className={SMALL}>SHORT DESCRIPTION</span>
        <input name={`${prefix}:description`} defaultValue={item?.description} maxLength={200} className={FIELD} />
      </label>

      <div className="mt-5 grid grid-cols-[6.5rem_repeat(3,minmax(0,1fr))] items-end gap-x-4 gap-y-3">
        <span />
        {tiers.map((t) => (
          <span key={t.id} className={SMALL}>
            {t.name.toUpperCase()}
          </span>
        ))}
        {(
          [
            ["full", "Complete (₦)"],
            ["sewing", "Sewing only (₦)"],
          ] as const
        ).map(([mode, label]) => (
          <div key={mode} className="contents">
            <span className="pb-2 text-[12px] text-ink/60">{label}</span>
            {TIER_IDS.map((t) => (
              <input
                key={t}
                name={`${prefix}:${mode}_${t}`}
                defaultValue={item?.prices[mode][t] ?? ""}
                inputMode="numeric"
                placeholder="—"
                aria-label={`${label} — ${t}`}
                className={CELL}
              />
            ))}
          </div>
        ))}
        <span className="pb-2 text-[12px] text-ink/60">Label</span>
        {TIER_IDS.map((t) => (
          <input
            key={t}
            name={`${prefix}:${t}_label`}
            defaultValue={item?.labels[t] ?? ""}
            maxLength={40}
            placeholder="optional"
            aria-label={`Label — ${t}`}
            className={CELL}
          />
        ))}
      </div>
    </>
  );
}

export function RateCardForm({
  items,
  tiers,
  usage,
}: {
  items: RateCardItem[];
  tiers: PriceTier[];
  usage: Record<string, number>;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveRateCard, {});

  return (
    <form action={action} className="mt-6">
      <fieldset disabled={pending} className="flex flex-col gap-6">
        <ul className="grid gap-6 xl:grid-cols-2">
          {items.map((item) => (
            <li key={item.slug} className="border border-ink/15 bg-ivory/60 p-6">
              <input type="hidden" name="slug" value={item.slug} />
              <RowFields prefix={item.slug} item={item} tiers={tiers} />
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4 text-[12px]">
                <span className="text-ink/50">
                  {usage[item.slug]
                    ? `Used by ${usage[item.slug]} piece${usage[item.slug] === 1 ? "" : "s"}`
                    : "Not used by any piece yet"}
                </span>
                {!usage[item.slug] && (
                  <label className="flex cursor-pointer items-center gap-2 text-[#9b3b2f]">
                    <input type="checkbox" name="remove" value={item.slug} className="accent-[#9b3b2f]" />
                    Remove on save
                  </label>
                )}
              </div>
            </li>
          ))}
          <li className="border border-dashed border-ink/30 p-6">
            <RowFields prefix="new" tiers={tiers} />
          </li>
        </ul>
        <Notice state={state} />
        <div>
          <button type="submit" className={PRIMARY}>
            {pending ? "SAVING…" : "SAVE RATE CARD"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
