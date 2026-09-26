import { DesktopHero } from "@/components/hero/desktop-hero";
import { MobileHero } from "@/components/hero/mobile-hero";

/**
 * Shared responsive shell — renders both art-directed variants (see
 * desktop-hero.tsx and mobile-hero.tsx). Both stay in the DOM; only one is
 * ever visible via each variant's own `hidden`/`block` classes, so there's
 * no client-side breakpoint check or layout flash on load.
 */
export function CinematicHero() {
  return (
    <>
      <DesktopHero />
      <MobileHero />
    </>
  );
}
