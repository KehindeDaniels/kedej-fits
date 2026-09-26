interface ShineSweepProps {
  /** Match the sweep's tint to the button's resting background. */
  tone?: "ivory" | "ink";
  /** Hide the sweep on hover — for buttons whose hover state inverts colors. */
  hideOnHover?: boolean;
}

/**
 * Reusable CTA sheen — a soft light sweep that crosses the button every ~5s,
 * then rests off-edge for most of the cycle (see the `cta-sheen` keyframe in
 * globals.css). Render as the first child of a `relative overflow-hidden`
 * button/link, with the real label/icon wrapped in their own `relative z-10`
 * span so they stay above it.
 */
export function ShineSweep({ tone = "ivory", hideOnHover = true }: ShineSweepProps) {
  return (
    <span
      aria-hidden="true"
      className={[
        "pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent to-transparent motion-reduce:hidden animate-[cta-sheen_5s_ease-in-out_infinite]",
        tone === "ivory" ? "via-ivory/35" : "via-ink/15",
        hideOnHover ? "group-hover:hidden" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
