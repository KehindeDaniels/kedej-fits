import { getImageProps } from "next/image";
import { DesktopHero } from "@/components/hero/desktop-hero";
import { MobileHero } from "@/components/hero/mobile-hero";
import { Navigation } from "@/components/layout/navigation";

/**
 * The figure that is each layout's largest paint. Both layouts are in the DOM,
 * so an eager image would download on both; a preload scoped to the breakpoint
 * starts only the one being shown, and the lazy <Image> then reuses it.
 * `src` and `sizes` must match that figure's <Image>.
 */
const LEAD_FIGURES = [
  { src: "/images/hero/model-suit-standing.png", sizes: "78vw", media: "(width < 48rem)" },
  { src: "/images/hero/model-agbada-sitting.png", sizes: "32vw", media: "(width >= 48rem)" },
];

/** Elements rather than ReactDOM.preload(), which also fires on pages that only prefetch this one. */
function LeadFigurePreloads() {
  return LEAD_FIGURES.map(({ src, sizes, media }) => {
    const { props } = getImageProps({ src, sizes, alt: "", fill: true });
    return (
      <link
        key={src}
        rel="preload"
        as="image"
        imageSrcSet={props.srcSet}
        imageSizes={props.sizes}
        fetchPriority="high"
        media={media}
      />
    );
  });
}

/**
 * Shared responsive shell — renders both art-directed variants (see
 * desktop-hero.tsx and mobile-hero.tsx). Both stay in the DOM; only one is
 * ever visible via each variant's own `hidden`/`block` classes, so there's
 * no client-side breakpoint check or layout flash on load.
 *
 * The shared (desktop) Navigation overlays the top of the page from here;
 * mobile-hero.tsx has its own header scoped to the mobile hero.
 */
export function CinematicHero() {
  return (
    <>
      <LeadFigurePreloads />
      {/* The page's one h1: both heroes show this line, and both are in the DOM. */}
      <h1 className="sr-only">KAYDEJ FITS bespoke Nigerian menswear. African Heritage. Modern Expression.</h1>
      <div className="hidden md:block">
        <Navigation overPhoto />
      </div>
      <DesktopHero />
      <MobileHero />
    </>
  );
}
