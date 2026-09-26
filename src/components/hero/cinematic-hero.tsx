import { DesktopHero } from "@/components/hero/desktop-hero";
import { MobileHero } from "@/components/hero/mobile-hero";
import { Navigation } from "@/components/layout/navigation";

/**
 * Shared responsive shell — renders both art-directed variants (see
 * desktop-hero.tsx and mobile-hero.tsx). Both stay in the DOM; only one is
 * ever visible via each variant's own `hidden`/`block` classes, so there's
 * no client-side breakpoint check or layout flash on load.
 *
 * The shared (desktop) Navigation is rendered here, as a plain sibling, not
 * inside DesktopHero. DesktopHero's `<section>` uses `isolate` so its own
 * models/copy z-index correctly, but that also traps any descendant into
 * one paint unit — harmless for content that stays inside the hero's box,
 * but Navigation is `position: fixed` and persists past it. Trapped inside
 * `isolate`, it would lose to every later page section (which paint above
 * the hero's whole untagged stacking level) the moment you scrolled past
 * the hero, i.e. exactly the "images render over the nav bar" bug. Mobile
 * doesn't need this: mobile-hero.tsx has its own non-fixed header that's
 * deliberately scoped to just the mobile hero.
 */
export function CinematicHero() {
  return (
    <>
      <div className="hidden md:block">
        <Navigation overPhoto />
      </div>
      <DesktopHero />
      <MobileHero />
    </>
  );
}
