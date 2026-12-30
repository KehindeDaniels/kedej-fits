import { DesktopHero } from "@/components/hero/desktop-hero";
import { MobileHero } from "@/components/hero/mobile-hero";
import { Navigation } from "@/components/layout/navigation";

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
      {/* The page's one h1: both heroes show this line, and both are in the DOM. */}
      <h1 className="sr-only">KEDEJ FITS bespoke Nigerian menswear. African Heritage. Modern Expression.</h1>
      <div className="hidden md:block">
        <Navigation overPhoto />
      </div>
      <DesktopHero />
      <MobileHero />
    </>
  );
}
