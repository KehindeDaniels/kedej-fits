"use client";

import {
  customPriceError,
  customPriceRange,
  formatNaira,
  type RateCardItem,
  type TierId,
} from "@/lib/pricing";
import { FIELD, LABEL } from "../ui";

/** "₦185,000" / "185 000" → 185000; empty or not a number → undefined. */
export function parseNaira(value: string) {
  const digits = value.replace(/[₦,\s]/g, "");
  return /^\d{1,9}$/.test(digits) ? Number(digits) : undefined;
}

/**
 * A piece's own complete-outfit price, inside its tier's range. Empty means
 * the rate-card price. The server checks the range again on save.
 */
export function CustomPriceField({
  garments,
  tier,
  value,
  onChange,
  name,
}: {
  garments: RateCardItem[];
  tier: TierId | undefined;
  value: string;
  onChange: (value: string) => void;
  /** Set when the field posts with a form. */
  name?: string;
}) {
  const range = tier && garments.length > 0 ? customPriceRange(garments, tier) : undefined;
  if (!tier || !range) return null;
  const amount = parseNaira(value);
  const problem =
    value.trim() === ""
      ? undefined
      : amount === undefined
        ? "Enter the price as a number, e.g. 185000."
        : customPriceError(garments, tier, amount);
  const hint =
    range.max == null
      ? `Optional · ${formatNaira(range.min)} or more`
      : `Optional · ${formatNaira(range.min)} – ${formatNaira(range.max)}`;

  return (
    <label className="flex max-w-xs flex-col gap-1">
      <span className={LABEL}>CUSTOM PRICE (COMPLETE OUTFIT)</span>
      <input
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode="numeric"
        placeholder={formatNaira(range.min)}
        aria-invalid={problem ? true : undefined}
        className={`${FIELD} tabular-nums`}
      />
      <span className={`text-xs ${problem ? "text-[#9b3b2f]" : "text-ink/50"}`}>
        {problem ?? hint}
      </span>
    </label>
  );
}
