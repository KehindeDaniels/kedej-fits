# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS, shadcn/ui (admin/forms surfaces only — the public site is custom-designed, not component-library-looking), Supabase (Postgres, Auth, Storage, RLS), GSAP + ScrollTrigger for scroll-driven animation, zustand for client configurator state, WhatsApp deep link (`wa.me`) for ordering. Decided by the user prior to this session; see `docs/premium_african_menswear_master_project_context.md` §45.

## Users

- **Customer**: a prospective buyer of premium bespoke/ready-to-wear Nigerian/African menswear (Native, Agbada, Suit, Senator categories), browsing to discover the brand, explore the collection, configure a garment (fabric/colour/size/fit/measurements), and place an enquiry. No account required — guest flow only for V1.
- **Designer/Admin**: the single brand owner/tailor operating the business. Not technical. Needs to add/edit styles, upload images, manage collections and customization options, optionally enable an interactive craft-story sequence per style, and track incoming enquiries through a status pipeline, without developer intervention.

## Product Purpose

A premium digital flagship for a Nigerian/African bespoke menswear brand. It functions as a fashion catalogue, style-discovery and customization experience, and WhatsApp-based ordering/enquiry system — not a conventional cart/checkout e-commerce store. Success is a visitor who leaves feeling "this is a serious African fashion brand" and completes the path: discover → style → configure → WhatsApp enquiry. On the business side, success is the designer having a working, self-service catalogue and an enquiry record they can act on, even though the actual sales conversation happens on WhatsApp.

## Positioning

Not "a website" — a custom digital fashion catalogue and bespoke-ordering platform. The differentiator a generic tailor site or template e-commerce store could not truthfully copy: a cinematic, scroll-driven brand narrative (three-model hero sequence + fabric-to-form craft story rendered via image-sequence/canvas, not video) paired with per-garment configurable customization and a WhatsApp-first ordering flow that still leaves the designer a structured enquiry record.

## Operating Context

- Customer journey: landing → brand story → craft story → collection → style detail → configure (fabric/colour/size/measurements/notes) → review → WhatsApp order, with the enquiry saved to Supabase before the WhatsApp redirect.
- Admin operates a private dashboard (desktop-first, need not be mobile-optimized) to manage collections, styles, media, customization options, optional per-style craft stories, and the enquiry pipeline (NEW → CONTACTED → QUOTED → CONFIRMED → IN PRODUCTION → COMPLETED/CANCELLED).
- Only ~3 flagship styles get the full interactive craft-story treatment; everything else uses high-quality static imagery.
- Full written brief, phased build plan, and data-model sketch live in `docs/premium_african_menswear_master_project_context.md` (source of truth for behavior/architecture decisions).
- Figma visual reference (hero + full page layout, layered source assets) lives in `docs/assets/` and `docs/assets/figma/`.

## Capabilities and Constraints

- Confirmed in scope for V1: public marketing/catalogue site, style configurator with flexible (not hardcoded) per-category options, measurements capture, WhatsApp enquiry generation with a human-readable reference ID, admin CRUD for catalogue/media/options/stories, enquiry management.
- Explicitly out of scope for V1: payment gateway, inventory/ERP, complex cart, delivery tracking, loyalty/CRM, multi-vendor, customer accounts.
- The cinematic hero and craft-story sequences must be built as canvas-rendered image sequences driven by GSAP ScrollTrigger scroll progress — not embedded video — and must degrade gracefully to a static hero/image on load failure or `prefers-reduced-motion`.
- Performance, responsive/mobile behavior, accessibility, and SEO are first-class requirements, not afterthoughts.
- Public site must not look like a shadcn/ui demo or generic template; shadcn is confined to admin/forms.
- Currently undecided/not yet provided: real WhatsApp business number, designer bio/history copy, final fabric/colour option catalogue, actual pricing (enquiry-based vs. displayed "from" pricing per style is still open).

## Brand Commitments

- **Brand name: KEDEJ FITS** (confirmed by the user; the Figma reference assets currently show placeholder copy under the name "ATELIER" with tagline "Bespoke Menswear" and "Lagos, Nigeria / Est. 2020" — the tagline/location/est.-year *format* carries over, only the brand name changes to KEDEJ FITS). Any code, copy, or asset still reading "ATELIER" is a known pending rename, not a second brand.
- Visual identity target: modern luxury fashion-house / editorial aesthetic — warm ivory / near-black / muted taupe / deep brown palette (placeholder pending a real logo/brand-color refresh), editorial serif display type + modern grotesk sans, restrained UI, large editorial photography, minimal chrome. Explicitly avoid Ankara-cliché/gold-on-black/generic "African website" decoration — African identity should come through garments, models, and craftsmanship, not decorative motifs.
- Style categories referenced in the brief and visual reference: Native, Agbada, Suits, Senator.

## Evidence on Hand

- Full written product brief: `docs/premium_african_menswear_master_project_context.md`.
- Visual reference (flattened composite screenshots): `docs/assets/*.png`.
- Figma-editable source package (layered SVG + separated hero model/background image layers): `docs/assets/figma/`. Per its own README, the three model image layers are reconstructed via subject-region clipping from a flattened screenshot, **not** real transparent cutouts — usable for prototyping hero mechanics, not as final production assets.
- No real product photography, fabric photography, logo, or finalized brand colors exist yet. Future work must not fabricate testimonials, pricing, or customer data — the testimonial/journal content shown in the Figma reference is example content, not real.

## Product Principles

1. Art direction and editorial craft outrank UI chrome — the brief explicitly ranks art direction > typography > photography > motion > UX > technology.
2. Every animation decision must justify its performance cost; if it doesn't clearly improve the experience, cut it.
3. Prototype cheaply before committing — validate scroll choreography with a handful of placeholder keyframes before generating/sourcing a dense production frame sequence.
4. The site must remain elegant and restrained rather than becoming an animation showcase.
5. Nothing should require developer intervention for the designer's day-to-day catalogue/enquiry work once V1 ships.

## Accessibility & Inclusion

`prefers-reduced-motion` must replace the scroll-driven cinematic sequences with a static/simplified experience. Semantic HTML, keyboard navigation, accessible focus states, meaningful alt text, and sufficient contrast are required; no essential information may be communicated only through animation or through text baked into generated images.
