"use client";

import { useState } from "react";
import {
  SERVICE_HINT,
  SERVICE_LABEL,
  formatNaira,
  groupRateCard,
  type PriceTier,
  type RateCardItem,
  type ServiceMode,
} from "@/lib/pricing";

const GRID = "grid grid-cols-3 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]";

/** The owner's rate card, garment by garment, for either service. */
export function RateCardTable({ tiers, items }: { tiers: PriceTier[]; items: RateCardItem[] }) {
  const sewingOffered = items.some((i) => Object.keys(i.prices.sewing).length > 0);
  const [mode, setMode] = useState<ServiceMode>("full");
  const visible = items.filter((i) => Object.keys(i.prices[mode]).length > 0);
  const groups = groupRateCard(visible);

  return (
    <div>
      {sewingOffered && (
        <div
          role="radiogroup"
          aria-label="Service"
          className="inline-flex border border-ink/20 p-1"
        >
          {(["full", "sewing"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={m === mode}
              onClick={() => setMode(m)}
              className={`min-h-11 px-5 text-left transition-colors duration-300 sm:px-7 ${
                m === mode ? "bg-ink text-ivory" : "text-ink/70 hover:text-ink"
              }`}
            >
              <span className="block text-[11px] tracking-[0.24em]">
                {SERVICE_LABEL[m].toUpperCase()}
              </span>
              <span
                className={`hidden text-[11px] sm:block ${m === mode ? "text-ivory/60" : "text-ink/45"}`}
              >
                {SERVICE_HINT[m]}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-12" role="table" aria-label={`Rate card — ${SERVICE_LABEL[mode]}`}>
        <div role="rowgroup">
          <div role="row" className={`${GRID} border-b border-ink pb-4`}>
            <span role="columnheader" className="sr-only md:not-sr-only md:text-[11px] md:tracking-[0.3em] md:text-ink/55">
              GARMENT
            </span>
            {tiers.map((t) => (
              <span
                key={t.id}
                role="columnheader"
                className="flex flex-col items-end gap-1 text-right"
              >
                <span className="font-display text-[1.35rem] leading-none sm:text-[1.6rem]">
                  {t.name}
                </span>
                {t.featured && (
                  <span className="text-[8px] tracking-[0.3em] text-brown sm:text-[9px]">
                    RECOMMENDED
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>

        <div key={mode} className="craft-swap" role="rowgroup">
          {groups.map((group) => (
            <div key={group.section}>
              <div role="row" className="pt-10 pb-3">
                <span role="rowheader" className="text-[11px] tracking-[0.34em] text-brown">
                  {group.section.toUpperCase()}
                </span>
              </div>
              {group.items.map((item) => (
                <div
                  key={item.slug}
                  role="row"
                  className={`${GRID} gap-y-3 border-b border-ink/10 py-5 md:items-baseline`}
                >
                  <span role="rowheader" className="col-span-3 md:col-span-1">
                    <span className="block font-display text-[1.3rem] leading-tight">{item.name}</span>
                    {item.description && (
                      <span className="mt-1 block text-[13px] leading-relaxed text-ink/55">
                        {item.description}
                      </span>
                    )}
                  </span>
                  {tiers.map((t) => {
                    const price = item.prices[mode][t.id];
                    return (
                      <span
                        key={t.id}
                        role="cell"
                        className={`text-right ${t.featured ? "text-ink" : "text-ink/80"}`}
                      >
                        <span className="sr-only">{t.name}: </span>
                        <span className="block text-[15px] tabular-nums sm:text-[1.05rem]">
                          {price == null ? "—" : formatNaira(price)}
                        </span>
                        {item.labels[t.id] && (
                          <span className="mt-0.5 block text-[11px] text-ink/50">
                            {item.labels[t.id]}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      {mode === "sewing" && (
        <p className="mt-6 text-[13px] leading-relaxed text-ink/60">
          Sewing only is offered for the garments listed here. You bring the fabric; the price
          covers the tailoring.
        </p>
      )}
    </div>
  );
}
