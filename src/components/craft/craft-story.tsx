import Image from "next/image";

const PROCESS_STEPS = [
  "The Fabric",
  "The Pattern",
  "The Cut",
  "The Stitch",
  "The Details",
  "The Final Look",
];

/**
 * Static stand-in for the scroll-driven, pinned image-sequence craft story
 * (brief §16–§20, §86, §137). That build needs real process photography
 * (fabric, hands, stitching) per flagship style — none exists yet, so this
 * section carries the narrative honestly without faking the interaction.
 */
export function CraftStory() {
  return (
    <section id="craft" className="bg-ink text-ivory">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="relative aspect-4/5 lg:aspect-auto">
          <Image
            src="/images/hero/hero-scene.png"
            alt="Fabric and craftsmanship detail"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            style={{ objectPosition: "20% 65%" }}
            className="object-cover"
          />
        </div>

        <div className="flex flex-col justify-center px-6 py-16 sm:px-10 lg:px-16 lg:py-24">
          <p className="mb-4 text-xs tracking-[0.3em] text-ivory/60">
            OUR CRAFT
          </p>
          <h2 className="font-display text-4xl leading-tight sm:text-5xl">
            From Fabric
            <br />
            to Form.
          </h2>
          <p className="mt-6 max-w-sm text-sm text-ivory/70">
            More than clothing — a journey of craftsmanship, culture, and
            character. Every piece moves through the same six stages before
            it reaches you.
          </p>

          <ol className="mt-10 flex flex-col gap-3 border-t border-ivory/15 pt-8 text-sm">
            {PROCESS_STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-4 text-ivory/70">
                <span className="text-xs tabular-nums text-ivory/40">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
