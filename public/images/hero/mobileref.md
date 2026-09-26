Refactor the existing CinematicHero component into a responsive luxury-fashion hero with TWO distinct visual compositions: DesktopHero and MobileHero.

IMPORTANT:
Do NOT try to make the desktop composition responsive by adding many Tailwind breakpoints, offsets, and conditional positioning rules.

Desktop and mobile are intentionally different art directions.

The existing desktop hero should remain visually consistent with the current design. Mobile should be treated as a completely intentional editorial composition.

==================================================
ARCHITECTURE
==================================================

Create:

components/
hero/
CinematicHero.tsx
DesktopHero.tsx
MobileHero.tsx
hero.config.ts

The main CinematicHero should only act as the shared responsive shell:

<CinematicHero>
  <DesktopHero />  // md and above
  <MobileHero />   // below md
</CinematicHero>

Use:

Desktop:
hidden md:block

Mobile:
md:hidden

Do not duplicate content unnecessarily. Shared content such as the headline, categories, CTA text, and metadata should come from a shared hero config.

==================================================
DESKTOP ART DIRECTION
==================================================

Preserve the current desktop composition and visual hierarchy.

Desktop contains:

1. Architectural background
   /images/hero/hero-background.png

2. Three models:
   - Agbada seated model
   - Black suit standing model
   - White Senator standing model

3. Desktop Navigation

4. Right-side editorial story navigation

5. Large left-aligned headline:

African
Heritage.
Modern
Expression.

"Expression." uses the gold accent.

6. Categories:

NATIVE / SUITS / SENATOR

7. CTA:

EXPLORE THE COLLECTION →

8. Scroll cue

9. Lagos metadata

10. Right-side:
    TRADITION
    TAILORED
    FOR TODAY

and:
MORE THAN
CLOTHES

Keep the existing desktop visual proportions and positioning as much as possible.

Do not unnecessarily redesign the desktop hero.

==================================================
MOBILE ART DIRECTION
==================================================

Mobile is NOT a scaled-down desktop.

Create a dedicated editorial mobile composition inspired by a high-end luxury fashion campaign.

Use ONLY TWO MODELS:

1. Agbada model — dominant foreground subject
2. Black suit model — secondary/background subject

Do NOT display the white Senator model on mobile.

The two models should be composed together as an elegant photographic scene.

The Agbada model should be the dominant visual anchor in the foreground.

The suit model should sit behind/above him, creating depth.

The models should feel like part of one cinematic fashion photograph rather than three separate floating PNGs.

==================================================
MOBILE BACKGROUND
==================================================

Use the architectural photography as the visual environment, but compose it specifically for mobile.

The hero should be:

- edge-to-edge
- full viewport height
- cinematic
- dark/luxurious
- editorial
- minimal

Use a subtle dark gradient overlay over the image/models.

The overlay should be strong enough to make the typography readable but subtle enough that the clothing and faces remain visible.

Do NOT create a separate cream/white content section underneath the image.

The entire mobile hero should feel like one photographic campaign cover.

==================================================
MOBILE HEADER
==================================================

Place the header directly over the photography.

Left:

ATELIER
BESPOKE MENSWEAR

Right:

Search icon
Hamburger icon

Do not show the desktop navigation links.

Keep the header minimal and elegant.

==================================================
MOBILE TYPOGRAPHY
==================================================

Place the typography directly over the photography.

Do not put the text inside a card.

Use the existing display serif font.

Headline:

African
Heritage.
Modern
Expression.

"Expression." should retain the gold/tan accent.

Use responsive typography with clamp() rather than a fixed mobile font size.

The headline should occupy approximately the left/center-left portion of the composition, while the models remain visible behind and beside it.

Typography should feel integrated into the photograph.

==================================================
MOBILE CONTENT
==================================================

Above the headline:

01 — 03

Below the headline:

NATIVE / SUITS / SENATOR

Then:

EXPLORE THE COLLECTION →

The CTA should be elegant and editorial.

Use a transparent/dark treatment with a thin border where appropriate.

Avoid a generic large rounded mobile button.

==================================================
MOBILE BOTTOM AREA
==================================================

Keep subtle editorial metadata anchored toward the bottom.

Left:

LAGOS, NIGERIA
EST. 2020

Center:

SCROLL
↓ inside a thin circular border

Right:

TRADITION
TAILORED
FOR TODAY

These should be small, widely tracked, and understated.

==================================================
IMPORTANT VISUAL RULES
==================================================

DO NOT:

- scale the desktop hero down
- simply stack desktop elements vertically
- show all three models on mobile
- show the Senator model on mobile
- move the desktop content below the image
- create separate white content sections
- put text in cards
- overcrowd the viewport
- use excessive gradients
- use excessive animations
- introduce rounded-card UI
- make the mobile design look like a generic responsive website

DO:

- treat mobile as its own art-directed composition
- use photography as the primary visual layer
- allow typography to float over the image
- use the Agbada model as the visual anchor
- position the suit model behind him
- preserve generous negative space
- maintain the luxury editorial aesthetic
- keep UI minimal
- preserve the existing typography and brand language

==================================================
IMAGE HANDLING
==================================================

The transparent model PNGs should remain reusable.

Desktop:

model-agbada-sitting.png
model-suit-standing.png
model-senator-standing.png

Mobile:

model-agbada-sitting.png
model-suit-standing.png

If necessary, create a separate mobile background asset:

hero-background-mobile.jpg

Do NOT create a second copy of the model assets.

Use object-contain and carefully controlled positioning for the transparent models.

The mobile focal point must be intentionally composed for common phone widths such as:

375px
390px
430px

Do not rely on one hardcoded background-position that only works at one width.

==================================================
RESPONSIVE ARCHITECTURE
==================================================

The important distinction is:

DesktopHero controls desktop composition.

MobileHero controls mobile composition.

Shared configuration controls content.

For example:

hero.config.ts

contains:

- eyebrow
- headline
- categories
- CTA
- location
- establishment
- editorial labels

Do not duplicate these strings between DesktopHero and MobileHero.

==================================================
CODE QUALITY
==================================================

Keep the implementation clean and production-ready.

Use semantic HTML.

Use Next.js Image correctly.

Maintain priority loading for above-the-fold hero images.

Use appropriate responsive sizes.

Avoid unnecessary JavaScript for responsive layout.

Prefer CSS/Tailwind for layout.

Do not introduce a new dependency just to implement the responsive composition.

If GSAP/animation is already present in the project, structure the components so desktop and mobile can later have separate animation timelines without coupling them.

==================================================
FINAL GOAL
==================================================

The result should feel like a premium African luxury menswear campaign.

Desktop:
large architectural editorial composition with three models.

Mobile:
full-screen cinematic fashion photograph with ONLY the Agbada and Suit models, with elegant typography layered over the photography.

The two experiences should clearly belong to the same brand, but they should NOT look like the same layout simply squeezed into different screen sizes.

Prioritize visual hierarchy, negative space, typography, model positioning, and luxury editorial composition over code reuse.

Before finishing, inspect the existing CinematicHero implementation and preserve anything that is already working well rather than unnecessarily rewriting unrelated code.
