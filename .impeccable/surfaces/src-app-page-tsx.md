---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: []
---

## Scope

Homepage (`/`), Persuade mode. Sections: cinematic hero, brand/craft intro, from-fabric-to-form craft story, signature collection, bespoke/fitting CTA, testimonial, journal, final WhatsApp CTA, footer.

## Audience / job / action / proof / constraints

A prospective bespoke-menswear customer arriving with no prior brand knowledge. Job: decide in the first viewport that this is a serious luxury African fashion house, not a template tailor site, then move toward Explore Collection or Book a Fitting. Proof: the three-model cinematic composition itself, plus craft-process imagery. Constraint: no Ankara/gold clichés, no template card grids, no shadcn-demo public UI, must degrade to a static hero under `prefers-reduced-motion` or asset-load failure.

## Direction contract

**THESIS:** The hero is not a banner with a headline over a photo — it is one continuous cinematic scene the visitor drives forward by scrolling, where three men's postures and arrivals *are* the brand statement. Refuses the category default of a static hero image plus a carousel of product cards below it.

**OWN-WORLD:** Warm ivory (#F4F1EB) / near-black (#111111) / muted taupe (#A39B8F) / deep brown (#332A23). Editorial serif display (large, line-broken, one word italicized in a warm gold-brown) over a modern grotesk sans for nav/labels/body. Square-cornered, minimal-chrome UI — thin-border secondary buttons, solid-fill primary buttons, no pills, no card shadows. Vertical tracked micro-labels (e.g. "SCROLL TO EXPLORE", "01—03") as the only decorative device, each carrying real wayfinding information, never a bare eyebrow.

**STORY:** Visitor understands within the first viewport: this is KAYDEJ FITS, a Lagos-based bespoke menswear house spanning Native/Agbada, Suits, and Senator wear. Scrolling advances the hero's cinematic composition; scrolling further reveals craftsmanship, then the collection, then how to commission a piece via WhatsApp.

**FIRST VIEWPORT:** Full-bleed photographic composition (architectural, warm-lit backdrop) with the Agbada model seated foreground-left, Suit model standing center, Senator model standing right — matching `docs/assets/Atelier_ African Heritage, Modern Expression.png` (1536×1024, the approved comp). Minimal top nav (wordmark + tagline left, 5 text links + search + "Book a Fitting" button + menu right). Large serif headline lower-left ("KAYDEJ FITS" brand narrative headline, last line italic/gold), category subline, one primary CTA with arrow, scroll cue beneath it. Right edge: small vertical story index (01/02/03) and supporting copy. Bottom-left: location/est. metadata.

**FORM:** Pinned scroll-driven canvas sequence (not the concept-seed dice — this direction is pinned by the user-supplied Figma comp and written brief, which override the roll per the skill's own rule that a brief-pinned direction always beats it).

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## Unresolved decisions

- Real WhatsApp number, real fabric/colour catalogue, real pricing model (shown vs. enquire-only) — placeholders until provided.
- Final production hero frame sequence — current model cutouts are reconstructed, not real transparent cutouts (see `docs/assets/figma/README_FIGMA.md`); usable now to prove scroll mechanics, must be replaced before ship.
- Full-page reference (`Atelier_ African Heritage, Modern Menswear.png`) is a lower-resolution (715×2200) directional reference for sections below the hero, not a pixel-precise comp — those sections follow its structure and the OWN-WORLD system rather than a measured diff.
