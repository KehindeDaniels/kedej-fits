# ATELIER — Figma Editable Landing Page

This package is a Figma-ready reconstruction of the premium African menswear landing page discussed in the project.

## Main file

`atelier_full_landing_page_figma_editable.svg`

Import this SVG into Figma by dragging it onto a Figma canvas.

## What is editable

The SVG is organized into named SVG groups:

- `01_HERO`
- `02_BRAND_INTRO`
- `03_CRAFT_STORY`
- `04_COLLECTION`
- `05_BESPOKE`
- `06_FINAL_CTA`
- `07_FOOTER`

Typography, headings, navigation, buttons, dividers, indicators, section backgrounds and other vector UI elements are SVG elements and should be editable after import/ungrouping.

## Separate image layers

The hero does NOT use the entire supplied screenshot as one background.

It contains separate image elements for:

- `image-model-agbada`
- `image-model-suit`
- `image-model-senator`
- `hero-architecture-background`

The collection also has separate image elements.

### Important source limitation

The original supplied artwork is a flattened PNG. It does not contain the original isolated model files.

Therefore, the three hero model image layers are reconstructed from the supplied flattened artwork using subject-region clipping. They are separate Figma image elements, but they are not perfect transparent cutouts of the people.

For production, replace these three image layers with the original individual model photographs/cutouts when those source assets are available. The Figma layout does not need to change.

## Page structure

1. Cinematic hero
2. Brand/craft introduction
3. From Fabric to Form interactive story
4. Signature collection
5. Bespoke configuration experience
6. Final WhatsApp/fitting CTA
7. Footer

## Design direction

- Premium African menswear
- Luxury fashion-house aesthetic
- Warm ivory / near-black / taupe / deep brown
- Editorial serif + modern grotesk
- Restrained UI
- Large imagery
- Generous whitespace
- Cinematic storytelling

## Animation implementation

The SVG is a design reference, not the runtime animation.

The website should implement the hero and craft story using:

- Next.js
- TypeScript
- GSAP
- ScrollTrigger
- Canvas/image sequences

The hero sequence remains:

Agbada standing → Agbada sits → Suit enters → Senator enters → final three-person composition.

