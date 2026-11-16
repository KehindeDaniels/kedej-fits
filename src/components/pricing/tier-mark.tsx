import type { TierId } from "@/lib/pricing";

const METAL: Record<TierId, string> = {
  bronze: "metal-bronze",
  silver: "metal-silver",
  gold: "metal-gold",
};

function label(names: string[]) {
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names[0]} to ${names[names.length - 1]}`;
}

/**
 * The tiers a piece is made in, as small polished-metal pips — the same
 * metals as the pricing page's tier medallions, so a card reads the same
 * wherever it appears. Quiet by design: it sits beside the price, it isn't
 * a badge.
 */
export function TierMark({
  tiers,
  tone = "light",
  className = "",
}: {
  /** In tier order. */
  tiers: { id: TierId; name: string }[];
  tone?: "light" | "dark";
  className?: string;
}) {
  if (tiers.length === 0) return null;
  const text = label(tiers.map((t) => t.name));
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap ${className}`}>
      <span aria-hidden className="flex -space-x-1">
        {tiers.map((t) => (
          <span
            key={t.id}
            className={`size-2.5 rounded-full ${METAL[t.id]} ring-[1.5px] ${
              tone === "light" ? "ring-ivory" : "ring-ink"
            } shadow-[inset_0_-1px_1px_rgb(0_0_0/0.3)]`}
          />
        ))}
      </span>
      <span
        className={`text-[10px] tracking-[0.2em] ${tone === "light" ? "text-ink/55" : "text-ivory/55"}`}
      >
        {/* Screen readers hear "Available in Bronze to Gold tiers"; the eye sees the short label. */}
        <span className="sr-only">Available in{" "}</span>
        <span aria-hidden>{text.toUpperCase()}</span>
        <span className="sr-only">{`${text} ${tiers.length === 1 ? "tier" : "tiers"}`}</span>
      </span>
    </span>
  );
}
