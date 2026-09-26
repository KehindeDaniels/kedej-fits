# Collection Craft Sections — Design & Interaction Specification

We are building a premium bespoke menswear website. The homepage has a cinematic hero showing three signature categories:

1. Native / Agbada
2. Suits
3. Senator

The next major section is an interactive "From Fabric to Form" craftsmanship experience.

The important concept is:

> The hero introduces the finished garments.
> The craftsmanship sections deconstruct those garments and show how each one is transformed from material into the finished form.

---

## Core Design Concept

Create a premium interactive section that visually transitions between:

- the raw fabric/material
- the construction/process
- the finished garment

The interaction should feel like an editorial fashion/art-direction experience rather than a standard website image slider.

The primary visual is a large full-bleed composition.

There should be:

1. A dark/neutral background
2. A fabric/material image
3. A finished garment image
4. A draggable vertical comparison slider
5. A circular handle on the slider
6. A craft/process navigation on the right
7. Editorial copy on the left
8. Previous/next controls
9. A category indicator
10. A CTA to explore that collection

---

# Important Interaction

The vertical line in the middle of the artwork is NOT decorative.

It is a real before/after comparison slider.

The user can drag the circular handle horizontally.

Initial state should show approximately:

- 75% fabric/material
- 25% finished garment

The finished garment exists underneath the fabric layer.

As the user drags the handle from left → right, more of the finished garment is revealed.

Example:

75% fabric / 25% garment

↓

50% fabric / 50% garment

↓

25% fabric / 75% garment

↓

100% finished garment

The interaction must support:

- mouse dragging
- touch dragging
- click/tap on the comparison area
- keyboard accessibility where practical

The handle should visually communicate that it is draggable.

Do not bake the slider line or handle into the image assets.

The slider line and handle must be HTML/CSS/SVG.

---

# Craft Process Navigation

On the right side of the desktop composition, show:

01 —
CATEGORY

Short category description.

Then the process stages:

● The Fabric
○ The Pattern
○ The Cut
○ The Stitch
○ The Details
○ The Final Look

The active stage changes according to the slider position.

Suggested mapping:

0–16% → The Fabric
16–33% → The Pattern
33–50% → The Cut
50–66% → The Stitch
66–83% → The Details
83–100% → The Final Look

The exact thresholds can be adjusted to make the interaction feel natural.

The user should also be able to click a process stage.

Clicking a stage should move the comparison slider to the corresponding position.

Do not make these transitions abrupt. Use smooth animation.

---

# CATEGORY 01 — NATIVE / AGBADA

Title:

From Fabric
to Form.

Category:

NATIVE

Description:

From cloth
to character.

The visual should use the same Agbada that was introduced in the homepage hero.

However, DO NOT simply reuse the hero image.

Use dedicated close-up assets showing:

1. The actual Native/Agbada fabric
2. The finished Native/Agbada garment

The fabric should dominate the initial composition.

The fabric should be highly detailed and tactile:

- woven/patterned texture
- folds
- embroidery
- subtle highlights
- rich brown/earth tones

The finished garment should show the same design language and garment identity as the hero.

The user should feel that they are seeing the exact piece from the hero being constructed.

---

# CATEGORY 02 — SUITS

The same interaction pattern should be reused for the Suit section.

Do NOT change the interaction model.

Use a new set of assets specifically created for the suit.

Assets:

1. Suit fabric/material close-up
2. Finished suit/form on transparent background
3. Optional detail assets if needed later

The fabric should communicate:

- tailoring cloth
- weave
- texture
- pinstripe/check/pattern where applicable
- premium wool or appropriate suiting material

The finished garment should be the same suit design introduced in the hero.

The section should communicate:

FABRIC → PATTERN → CUT → STITCH → DETAILS → FINAL LOOK

The visual identity should change to suit the material, but the component architecture and interaction remain consistent.

---

# CATEGORY 03 — SENATOR

Again, use the exact same interaction model.

Assets:

1. Senator fabric close-up
2. Finished Senator garment/form on transparent background
3. Optional embroidery/detail assets

The fabric should communicate:

- texture
- embroidery
- traditional detailing
- contemporary African tailoring

The finished garment should correspond to the Senator outfit shown in the hero.

The experience should communicate:

RAW MATERIAL → CRAFT → FINISHED SENATOR

---

# Asset Architecture

Each category should have its own assets.

Example:

/images/collections/native/
fabric.webp
garment.png

/images/collections/suits/
fabric.webp
garment.png

/images/collections/senator/
fabric.webp
garment.png

Use WebP/AVIF for photographic backgrounds where appropriate.

Use transparent PNG/WebP for isolated garments.

Do not flatten the garment and fabric into one image because the comparison interaction requires independent layers.

---

# Layer Architecture

The visual should be structured approximately as:

Background
↓
Finished garment
↓
Fabric layer
↓
Clipping/reveal mask
↓
Comparison divider
↓
Drag handle

The fabric layer should be clipped according to the slider percentage.

The garment remains underneath.

This should be implemented with CSS clipping/masking rather than generating multiple images.

---

# Desktop Layout

Desktop should feel like a luxury editorial spread.

Approximately:

LEFT 25–30%
Editorial content

CENTER / MAIN VISUAL 50–60%
Interactive fabric/form comparison

RIGHT 15–20%
Process navigation

The main visual should dominate.

Do not make the section look like three independent cards.

Everything should feel like one continuous cinematic composition.

---

# Typography

Use the same typography system established by the hero.

Large editorial serif headline:

"From Fabric
to Form."

Small uppercase sans-serif eyebrow:

"OUR CRAFT"

Body copy should be restrained.

Use generous letter spacing for labels.

The typography should never compete with the fabric imagery.

---

# Controls

Left side:

Previous / next circular controls.

Example:

← →

Below:

01 / 03

These control the three collection categories:

01 Native
02 Suits
03 Senator

Changing category should transition the visual smoothly.

Do not reload the page.

---

# CTA

Bottom/right area:

EXPLORE NATIVE →

For the other categories:

EXPLORE SUITS →

EXPLORE SENATOR →

The CTA should change dynamically with the active category.

---

# Mobile Design

Do NOT simply shrink the desktop layout.

Create a separate mobile composition.

Mobile should remain centered and editorial.

Desktop:

LEFT COPY | LARGE VISUAL | RIGHT PROCESS

Mobile:

CATEGORY
↓
TITLE
↓
LARGE INTERACTIVE VISUAL
↓
PROCESS STAGES
↓
CTA

The comparison slider must remain fully usable with touch.

The process stages can become a horizontal/vertical compact navigation below the visual.

Do not show the large desktop right-side process column on mobile.

The mobile composition should prioritize:

1. Garment/fabric visual
2. Slider interaction
3. Category
4. Typography
5. CTA

---

# Performance Requirements

This is an image-heavy section, so performance is important.

Do not use unnecessary animation libraries.

Prefer:

- CSS transforms
- CSS clip-path / mask
- Pointer Events
- requestAnimationFrame where necessary
- Next.js Image where appropriate

Avoid continuously re-rendering the entire component while dragging.

The drag interaction should update only the reveal position and active stage.

Images should be optimized and appropriately sized.

Lazy-load sections/categories that are not immediately visible.

---

# Component Architecture

Do not create three completely separate implementations.

Create a reusable component:

<CollectionCraftSection />

The component should receive category data.

For example:

const collections = [
{
id: "native",
title: "NATIVE",
description: "From cloth to character.",
fabricImage: "...",
garmentImage: "...",
cta: "EXPLORE NATIVE",
},
{
id: "suits",
title: "SUITS",
description: "Confidence tailored.",
fabricImage: "...",
garmentImage: "...",
cta: "EXPLORE SUITS",
},
{
id: "senator",
title: "SENATOR",
description: "Modern heritage.",
fabricImage: "...",
garmentImage: "...",
cta: "EXPLORE SENATOR",
},
];

The interaction component should be reusable for all three.

Only the content/assets change.

---

# Most Important Visual Principle

The user should NOT feel like they are looking at:

"Image A + Image B + slider."

They should feel like:

"I am peeling back the fabric to discover how this garment was made."

The transition from fabric → finished garment should therefore feel physical, tactile and intentional.

The overall aesthetic should remain:

- premium
- minimal
- African contemporary
- editorial
- sophisticated
- restrained
- cinematic

Avoid excessive UI decoration, gradients, cards, shadows, or generic SaaS-style controls.
