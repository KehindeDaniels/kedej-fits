import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

const EASE = "power3.out";
const START = "top 88%";

/** Registers every reveal inside `root` (see scroll-reveal.tsx). Returns the undo. */
export function setUpReveals(root: HTMLElement) {
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const belowFold = (kind: string) =>
      gsap.utils
        .toArray<HTMLElement>(`[data-reveal='${kind}']`, root)
        .filter((el) => el.getBoundingClientRect().top >= window.innerHeight);

    belowFold("heading").forEach((el) => {
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit: (split) =>
          gsap.fromTo(
            split.lines,
            { yPercent: 100 },
            {
              yPercent: 0,
              duration: 0.9,
              stagger: 0.09,
              ease: EASE,
              scrollTrigger: { trigger: el, start: START, once: true },
              // Restore the original markup once landed — masks would
              // otherwise clip descenders at the headings' tight leading.
              onComplete: () => split.revert(),
            },
          ),
      });
    });

    const fades = belowFold("fade");
    if (fades.length) gsap.set(fades, { opacity: 0, y: 14 });
    ScrollTrigger.batch(fades, {
      start: START,
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.07,
          ease: EASE,
          clearProps: "opacity,transform",
        }),
    });

    // Card photos keep their own CSS hover zoom (catalogue-plate.tsx), so
    // the card moves as a whole — tweening the img would fight that
    // transition.
    const cards = belowFold("card");
    if (cards.length) gsap.set(cards, { opacity: 0, y: 28 });
    ScrollTrigger.batch(cards, {
      start: START,
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: EASE,
          clearProps: "opacity,transform",
        }),
    });

    /* ---- Scrubbed: progress follows the scrollbar, both ways ---- */

    // Intro copy brightens word by word as it's read down the page.
    belowFold("words").forEach((el) => {
      SplitText.create(el, {
        type: "words",
        autoSplit: true,
        onSplit: (split) =>
          gsap.fromTo(
            split.words,
            { opacity: 0.18 },
            {
              opacity: 1,
              stagger: 0.1,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 85%",
                end: "bottom 50%",
                scrub: true,
              },
            },
          ),
      });
    });

    // A photograph opens from a cropped frame to full bleed.
    belowFold("unveil").forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: "inset(12% 8% 12% 8%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 95%",
            end: "top 45%",
            scrub: true,
          },
        },
      );
    });

    const lines = belowFold("line");
    if (lines.length) gsap.set(lines, { scaleX: 0, transformOrigin: "left center" });
    ScrollTrigger.batch(lines, {
      start: START,
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          scaleX: 1,
          duration: 0.9,
          ease: EASE,
          clearProps: "transform",
        }),
    });
  });

  // Scrubbed depth as a full-height section scrolls away: each
  // `data-parallax` layer drifts by its own yPercent (bigger = further
  // back), and `data-parallax-fade` layers fade out on the way. Progress
  // 0 is the untouched layout, so nothing needs hiding up front.
  mm.add(
    "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    () => {
      gsap.utils
        .toArray<HTMLElement>("[data-parallax]", root)
        .forEach((el) => {
          const section = el.closest("section");
          if (!section) return;
          gsap.to(el, {
            yPercent: Number(el.dataset.parallax),
            ...(el.hasAttribute("data-parallax-fade") && { opacity: 0 }),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        });
    },
  );

  // Filtering a listing or loading late content changes the page's height, and
  // with it where every trigger sits.
  let height = root.ownerDocument.body.offsetHeight;
  const observer = new ResizeObserver(() => {
    const next = document.body.offsetHeight;
    if (next === height) return;
    height = next;
    ScrollTrigger.refresh();
  });
  observer.observe(document.body);

  return () => {
    observer.disconnect();
    mm.revert();
  };
}
