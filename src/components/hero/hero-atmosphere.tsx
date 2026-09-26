interface Mote {
  top: string;
  left: string;
  size: number;
  delay: number;
  duration: number;
  tone: "gold" | "ivory";
}

const DESKTOP_MOTES: Mote[] = [
  { top: "14%", left: "10%", size: 6, delay: 0, duration: 7.5, tone: "ivory" },
  { top: "24%", left: "63%", size: 5, delay: 1.6, duration: 8.5, tone: "gold" },
  { top: "10%", left: "38%", size: 5, delay: 3.2, duration: 6.8, tone: "ivory" },
  { top: "40%", left: "90%", size: 8, delay: 2.2, duration: 9.2, tone: "gold" },
  { top: "60%", left: "6%", size: 5, delay: 0.8, duration: 7.8, tone: "ivory" },
  { top: "20%", left: "80%", size: 6, delay: 4, duration: 8, tone: "gold" },
];

const MOBILE_MOTES: Mote[] = [
  { top: "12%", left: "18%", size: 5, delay: 0, duration: 7.2, tone: "ivory" },
  { top: "22%", left: "72%", size: 6, delay: 1.8, duration: 8.4, tone: "gold" },
  { top: "8%", left: "50%", size: 5, delay: 3, duration: 6.6, tone: "ivory" },
  { top: "30%", left: "85%", size: 5, delay: 2.4, duration: 9, tone: "gold" },
];

const GLOW: Record<Mote["tone"], string> = {
  gold: "0 0 12px 4px rgba(176, 141, 87, 0.65)",
  ivory: "0 0 12px 4px rgba(244, 241, 235, 0.55)",
};

/**
 * Ambient light motes drifting behind the models — reads as dust catching
 * light in the sunlit stairwell background, not decorative sparkle. Purely
 * atmospheric, so it's hidden outright under prefers-reduced-motion rather
 * than reduced in place.
 */
export function HeroAtmosphere({ variant }: { variant: "desktop" | "mobile" }) {
  const motes = variant === "desktop" ? DESKTOP_MOTES : MOBILE_MOTES;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-6 overflow-hidden motion-reduce:hidden"
    >
      {motes.map((mote, i) => (
        <span
          key={i}
          className={`hero-mote absolute rounded-full ${
            mote.tone === "gold" ? "bg-gold/90" : "bg-ivory/90"
          }`}
          style={{
            top: mote.top,
            left: mote.left,
            width: mote.size,
            height: mote.size,
            boxShadow: GLOW[mote.tone],
            animationDelay: `${mote.delay}s`,
            animationDuration: `${mote.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
