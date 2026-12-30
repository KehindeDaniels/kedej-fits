import Image from "next/image";
import type { CatalogueImage } from "@/types/catalogue";

/** The studio plate products are shot against — lighter than the dark
 * sections so the pieces read as objects, not as more darkness. */
export const STUDIO_SURFACE =
  "bg-[radial-gradient(110%_85%_at_50%_18%,#c4b39c_0%,#9a8670_42%,#5b4a3b_100%)]";

/**
 * The image area of a catalogue card. Photos crop to fill; transparent
 * cutouts sit on the backdrop, anchored to the floor. With no image at all,
 * the plate falls back to the collection name set large, so a new collection
 * still reads as intentional before its photography exists.
 */
export function CataloguePlate({
  image,
  backdrop,
  fallbackName,
  sizes,
  surface = "bg-[radial-gradient(120%_90%_at_50%_15%,#4a3a2c_0%,#241b14_55%,#120d09_100%)]",
  className = "",
  priority = false,
}: {
  image?: CatalogueImage;
  backdrop?: string;
  fallbackName: string;
  sizes: string;
  /** Background behind cutouts when there is no backdrop image. */
  surface?: string;
  className?: string;
  /** The page's LCP image: fetch it first instead of lazy-loading. */
  priority?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden ${surface} ${className}`}
    >
      {backdrop && (
        <Image
          src={backdrop}
          alt=""
          fill
          sizes={sizes}
          className="object-cover"
        />
      )}

      {image ? (
        <Image
          src={image.url}
          alt={image.alt}
          fill
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          sizes={sizes}
          style={{ objectPosition: image.position ?? (image.cutout ? "50% 100%" : "50% 50%") }}
          className={`transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] ${
            image.cutout ? "origin-bottom object-contain p-[6%] pb-0" : "origin-top object-cover"
          }`}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span
            aria-hidden
            className="font-display text-[clamp(5rem,9vw,8rem)] leading-none text-gold/35 italic transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          >
            {fallbackName.charAt(0)}
          </span>
          <span className="mt-3 text-[11px] tracking-[0.34em] text-ivory/60">
            LOOKBOOK IN PROGRESS
          </span>
        </div>
      )}
    </div>
  );
}
