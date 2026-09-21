# Premium African Menswear Website — Master Project Context & Build Brief

> **Purpose of this document**
>
> This is the consolidated project context from our discussion so far. It is intended to be the **starting reference for Claude Code** and for the implementation of the website. It captures the product concept, UX direction, visual language, interaction concepts, architecture, data model, asset strategy, admin requirements, pricing discussions, and the decisions/ideas we have established.
>
> **Important:** Treat this document as the source of truth for the project direction unless a later conversation explicitly changes a decision.

---

# 1. PROJECT OVERVIEW

We are building a **premium Nigerian/African menswear fashion website** for a tailor/fashion designer.

This should NOT feel like:

- a generic Nigerian tailor website
- a basic WordPress fashion website
- a normal online store
- a template-based e-commerce site
- an over-designed “African” website filled with patterns and gold
- a generic catalogue with cards and buttons everywhere

The intended experience is closer to a **modern luxury fashion house / editorial fashion brand**.

The website should communicate:

- craftsmanship
- African identity
- modern sophistication
- confidence
- premium tailoring
- exclusivity
- attention to detail
- contemporary Nigerian menswear
- bespoke/custom fashion

The website is primarily a:

1. **Fashion catalogue**
2. **Style discovery experience**
3. **Customization/configuration experience**
4. **WhatsApp enquiry/order system**
5. **Brand/editorial experience**
6. **Potentially a lightweight CRM/enquiry tracking system for the designer**

It does NOT need to behave like a conventional cart/checkout e-commerce platform for V1.

---

# 2. CORE CUSTOMER JOURNEY

The intended customer journey is:

```text
LANDING PAGE
     ↓
Experience the brand
     ↓
Explore featured craftsmanship/story
     ↓
Browse collection
     ↓
Open a specific style
     ↓
Customize/configure it
     ↓
Choose fabric / colour / size / options
     ↓
Add measurements / notes where required
     ↓
Review selections
     ↓
ORDER VIA WHATSAPP
     ↓
Pre-populated structured WhatsApp message
     ↓
Designer continues conversation manually
```

The website should answer four questions in sequence:

### 1. Who are we?
The cinematic hero / brand story.

### 2. How do we create?
The fabric-to-form craftsmanship interaction.

### 3. What can I get?
The collection/catalogue.

### 4. How do I order?
The customization + WhatsApp workflow.

This narrative is important.

---

# 3. OVERALL DESIGN PHILOSOPHY

The visual direction is:

- modern
- clean
- extremely elegant
- sleek
- sharp
- minimalist
- premium
- editorial
- cinematic
- architectural
- sophisticated
- confident

The site should feel like a **luxury fashion house**, not a “tailor website”.

The user specifically wants something that feels **“bad ass”** while remaining elegant and restrained.

The design should use:

- generous whitespace
- strong typography
- large editorial imagery
- restrained navigation
- subtle micro-interactions
- carefully controlled animation
- high-quality photography
- strong visual hierarchy
- minimal UI chrome

Avoid visual clutter.

---

# 4. THINGS TO AVOID

Do NOT default to:

- Ankara patterns everywhere
- excessive African motifs
- excessive gold
- gold-on-black clichés
- gradients everywhere
- giant generic rounded buttons
- too many cards
- busy navigation
- excessive shadows
- excessive borders
- generic e-commerce grids
- stock-photo-looking imagery
- excessive animation
- too many sections fighting for attention
- a dashboard-like homepage
- cheap “tailor” aesthetic
- template-looking components

African identity should come primarily through:

- the garments
- the models
- the photography
- the craftsmanship
- the storytelling
- the brand language

—not through decorative clichés.

---

# 5. INITIAL VISUAL PALETTE

A suggested starting palette:

```text
Warm Ivory       #F4F1EB
Near Black       #111111
Muted Taupe      #A39B8F
Deep Brown       #332A23
```

This is a starting direction rather than an immutable final palette.

The final palette should be refined using the actual brand identity/logo once available.

The visual mood should be:

- warm
- understated
- expensive
- tactile
- editorial

Dark sections can use near-black/deep brown.

Light sections can use warm ivory rather than pure white.

---

# 6. TYPOGRAPHY DIRECTION

Recommended typography pairing:

### Display / editorial

Something in the style of:

- Canela-like serif
- Instrument Serif
- Cormorant Garamond
- another sophisticated fashion/editorial serif

### UI / body / navigation

A modern grotesk/sans-serif such as:

- Neue Montreal
- Helvetica Now
- Inter
- Satoshi

The exact fonts can be selected later.

The important principle is:

```text
EDITORIAL SERIF
+
MODERN GROTESK
```

The typography should create a luxury editorial feel without becoming overly ornate.

---

# 7. HOMEPAGE STRUCTURE

A proposed landing page structure:

```text
01. HERO
02. BRAND / CRAFT INTRO
03. CINEMATIC / INTERACTIVE STORY
04. FEATURED CRAFT / FABRIC-TO-FORM
05. COLLECTION
06. BESPOKE EXPERIENCE
07. TESTIMONIALS / JOURNAL (OPTIONAL)
08. WHATSAPP CTA
09. FOOTER
```

However, the hero and craft interactions should not be combined into one giant animation.

There are two distinct interactive experiences.

---

# 8. INTERACTIVE EXPERIENCE #1 — CINEMATIC HERO

This is the most distinctive idea discussed.

The hero should not simply display three static men.

The three men become part of a **scroll-driven cinematic scene**.

## Initial characters

Three Black male models representing three major style categories:

1. Native / Agbada
2. Suit
3. Senator

The visual reference we liked had:

- three Black male models
- luxury editorial photography
- one in Native/Agbada
- one in a dark suit
- one in a white/light Senator
- minimalist luxury environment
- strong composition
- sophisticated lighting
- premium fashion-house atmosphere

---

# 9. HERO ANIMATION STORY

The proposed hero narrative:

### Scene 1 — Agbada

The page starts with the Agbada/Native man standing.

He is the primary visual focus.

The scene should feel calm and powerful.

### Scroll

As the user scrolls:

The Agbada man transitions from:

```text
STANDING
   ↓
MOVEMENT
   ↓
SITTING
```

This should feel like a continuous cinematic movement.

Not:

```text
Image A
hard cut
Image B
```

but:

```text
continuous visual progression
```

---

### Scene 2 — Suit enters

After the Agbada man has settled into the seated position:

The Suit man walks into the composition.

He enters naturally as the user continues scrolling.

The movement should feel choreographed rather than like a separate slide.

---

### Scene 3 — Senator enters

After the Suit man establishes his position:

The Senator man walks into the composition.

Again, the user controls the progression through scrolling.

---

### Scene 4 — Final composition

Eventually:

```text
Agbada man
+
Suit man
+
Senator man
```

are all established together.

This becomes the final hero composition.

Then the hero transitions naturally into the next section.

---

# 10. HERO ANIMATION PRINCIPLE

This should be treated as:

> **one continuous cinematic story**

NOT four separate hero slides.

The desired feeling is:

```text
Scroll
   ↓
Camera/story evolves
   ↓
Character movement
   ↓
New character enters
   ↓
Composition builds
   ↓
Final fashion statement
```

---

# 11. HERO SCROLL LENGTH

A possible implementation is approximately:

```text
100vh — initial hero state

+100vh — Agbada movement

+100vh — Suit entrance

+100vh — Senator entrance

+100vh — final composition / CTA

≈ 4–5 viewport heights
```

This is an initial implementation idea, not a hard requirement.

The actual duration should be determined by the animation.

The experience must not feel unnecessarily long.

---

# 12. HERO TEXT DIRECTION

One preferred hero concept included:

```text
AFRICAN HERITAGE.
MODERN EXPRESSION.
```

Supporting category text:

```text
NATIVE / SUITS / SENATOR
```

Primary CTA:

```text
EXPLORE THE COLLECTION
```

Location/brand metadata:

```text
LAGOS, NIGERIA
EST. 2020
```

These are examples from the visual concept and can be adapted once the actual brand name and history are known.

---

# 13. HERO NAVIGATION

Navigation should be minimalist.

Potential structure:

```text
LOGO

COLLECTION
BESPOKE
ABOUT
CONTACT

[ORDER / WHATSAPP]
```

Do not overload the navbar.

It should remain visually quiet so the photography dominates.

---

# 14. HERO SCROLL INDICATOR

We discussed where the scroll indicator should go.

Preferred placement:

Under the primary CTA on the left.

Example:

```text
EXPLORE THE COLLECTION

SCROLL TO EXPLORE
↓
```

It should be subtle.

Not large.

Not distracting.

The downward arrow is a small cue.

---

# 15. HERO STORY INDICATOR

A separate right-side indicator was discussed:

```text
01
02
03
```

This is NOT the scroll cue.

It represents the hero/story progression.

It can subtly indicate:

```text
01 — Native
02 — Suit
03 — Senator
```

or simply represent story stages.

It should be restrained.

---

# 16. SECOND INTERACTION — FABRIC TO FORM

After the hero, we discussed a second major interaction.

This section tells the user:

> **How do we create?**

Possible section title:

```text
FROM FABRIC TO FORM
```

or:

```text
FROM FABRIC TO IDENTITY
```

The final wording can be refined.

---

# 17. FABRIC-TO-FORM EXPERIENCE

The user scrolls through the craftsmanship process.

The visual progression could be:

```text
RAW FABRIC
    ↓
PATTERN
    ↓
CUTTING
    ↓
CONSTRUCTION
    ↓
STITCHING
    ↓
GARMENT FORMING
    ↓
FINISHED GARMENT
    ↓
MODEL WEARING GARMENT
```

This should feel like the garment is being created in front of the user.

Again:

**NOT a conventional video embedded on the page.**

It should be a scroll-driven visual sequence.

---

# 18. HOW MANY CRAFT STORIES?

We discussed whether every outfit should have this interactive transformation.

Decision:

**No.**

Do not make every product a cinematic interactive experience.

That would make the website:

- too heavy
- too repetitive
- too slow
- less premium
- harder to maintain

Instead, feature approximately **3 flagship craft stories**.

For example:

```text
FEATURED STORY 01
Native / Agbada

FEATURED STORY 02
Suit

FEATURED STORY 03
Senator
```

The exact three should depend on the designer's strongest collections.

Everything else can use normal high-quality static product imagery.

---

# 19. DATABASE REQUIREMENT FOR CRAFT STORIES

The interactive story should be **optional per style**.

Do not make every style require a story.

Conceptually:

```text
style
  has_interactive_story: boolean
```

or equivalent relational structure.

This allows:

```text
Style A → interactive story
Style B → no story
Style C → interactive story
Style D → no story
```

The admin should be able to enable/disable the experience.

---

# 20. IMPORTANT DISTINCTION BETWEEN THE TWO INTERACTIONS

These two interactions have different purposes.

## Hero

Answers:

> WHO ARE WE?

It establishes:

- identity
- attitude
- visual language
- categories
- brand presence

## Craft section

Answers:

> HOW DO WE CREATE?

It establishes:

- craftsmanship
- process
- quality
- tailoring
- detail

Then:

## Collection

Answers:

> WHAT CAN I GET?

Then:

## Configuration / WhatsApp

Answers:

> HOW DO I GET MINE?

This creates a coherent narrative rather than random animation.

---

# 21. WEBSITE IS NOT VIDEO-BASED

A critical decision:

The final website should **not simply embed a video** for the hero or craft animation.

The desired mechanism is:

```text
Scroll position
      ↓
Animation progress
      ↓
Current frame
      ↓
Canvas rendering
```

This provides:

- direct user control
- precise scroll synchronization
- cinematic feel
- easy reverse playback
- responsive interaction
- ability to stop/reverse naturally
- no conventional video controls

---

# 22. IMAGE-SEQUENCE TECHNIQUE

The recommended web implementation is an image sequence.

Example:

```text
frame-001.webp
frame-002.webp
frame-003.webp
...
frame-100.webp
```

As scroll progress changes:

```text
0% → frame 001
10% → frame 010
20% → frame 020
...
100% → frame 100
```

The browser renders the current frame into a `<canvas>`.

This avoids placing hundreds of `<img>` elements in the DOM.

---

# 23. CANVAS ARCHITECTURE

Conceptual architecture:

```text
ScrollTrigger
     ↓
scroll progress (0 → 1)
     ↓
frame index
     ↓
Image sequence
     ↓
Canvas
     ↓
User sees animation
```

Example conceptual calculation:

```ts
const frameIndex = Math.floor(progress * (frames.length - 1))
```

Then draw:

```ts
ctx.drawImage(frames[frameIndex], ...)
```

Actual implementation should account for:

- DPR
- responsive sizing
- object-fit / cover behavior
- preload strategy
- memory limits
- mobile performance
- image decoding
- frame skipping
- resize handling

---

# 24. RECOMMENDED ANIMATION LIBRARY

Recommended:

```text
GSAP
+
ScrollTrigger
```

Optional:

```text
Lenis
```

for smooth scrolling if appropriate.

GSAP is preferred for the sophisticated scroll choreography because it provides strong control over:

- pinned sections
- scrubbed animation
- progress
- timelines
- sequencing
- enter/exit choreography

Framer Motion/Motion could be used for simpler UI animation, but GSAP + ScrollTrigger is the preferred tool for this specific cinematic experience.

---

# 25. THREE.JS / WEBGL

Three.js/WebGL is possible, but it is not required for V1.

Do not introduce 3D complexity unless the design genuinely requires:

- actual 3D camera movement
- 3D garments
- real-time lighting
- 3D character transformation
- interactive 3D objects

For the current concept:

```text
2D image sequence
+
Canvas
+
GSAP ScrollTrigger
```

is sufficient.

---

# 26. PROTOTYPING THE ANIMATION

Do not immediately generate 100+ frames.

Start with approximately **5–7 key states**.

For the hero:

```text
A — Agbada standing
B — Agbada beginning to sit
C — Agbada seated
D — Suit entering
E — Suit established
F — Senator entering
G — Final three-person composition
```

Use these to validate:

- composition
- timing
- scroll length
- visual hierarchy
- character positions
- overall cinematic feel

Only after the choreography works should the project generate a dense frame sequence.

---

# 27. POTENTIAL FRAME WORKFLOW

Once the concept is proven:

```text
Keyframes
   ↓
Generate/interpolate intermediate motion
   ↓
Extract/render frames
   ↓
Compress frames
   ↓
Upload to Supabase Storage
   ↓
Serve to frontend
   ↓
Canvas + ScrollTrigger
```

A source video may be used internally to help generate motion, but the final website still uses frames.

---

# 28. AI ASSET GENERATION STRATEGY

The user currently has:

- ChatGPT / GPT
- Claude

The user does NOT currently have a Higgsfield subscription.

That is fine.

We do not need to buy Higgsfield before beginning.

---

# 29. ROLE OF GPT

GPT can be used for:

- creative direction
- image generation
- fashion visual concepts
- keyframe creation
- prompt refinement
- composition exploration
- art direction
- consistency planning
- UX brainstorming
- technical architecture
- implementation assistance

The immediate priority is to create the visual keyframes.

---

# 30. ROLE OF CLAUDE

Claude can be used for:

- design/code planning
- implementation
- Next.js architecture
- component generation
- GSAP/ScrollTrigger implementation
- canvas frame-sequence implementation
- responsive behavior
- performance optimization
- admin dashboard implementation
- Supabase integration
- schema generation
- debugging
- refactoring

Claude should receive this document as the initial project context.

---

# 31. HIGGSFIELD — OPTIONAL, NOT REQUIRED

Higgsfield was discussed as a potential future asset-generation/motion tool.

The current conclusion:

**Do not make Higgsfield a prerequisite for starting the project.**

It could become useful if we need:

- sophisticated in-between motion
- character-consistent video/image generation
- start/end frame generation
- motion control
- keyframe interpolation
- more advanced fashion movement

But first validate the concept with GPT-generated keyframes.

---

# 32. POSSIBLE CLAUDE + HIGGSFIELD WORKFLOW

If Higgsfield is later subscribed to:

```text
Claude
  ↓
Creative direction / prompts / sequencing
  ↓
Higgsfield
  ↓
Character-consistent fashion imagery
  ↓
Motion / keyframes / interpolation
  ↓
Frame sequence
  ↓
Next.js website
```

Claude can remain the planning/coding layer while Higgsfield handles more specialized image/motion generation.

---

# 33. ASSET CONSISTENCY IS CRITICAL

The biggest challenge with AI-generated animation is consistency.

The following must remain stable across frames:

- model identity
- face
- hairstyle
- skin tone
- body proportions
- garments
- garment details
- environment
- camera angle
- focal length
- lighting
- shadows
- background
- relative position
- scale

The site should NOT look like:

```text
Frame 1 → one person
Frame 2 → slightly different person
Frame 3 → different clothing
Frame 4 → different room
```

That would immediately destroy the premium effect.

---

# 34. HERO VISUAL REFERENCE WE LIKED

The strongest hero concept generated so far featured:

- three Black male models
- left/primary model in Native/Agbada
- central/right model in dark suit
- another model in white/light Senator
- editorial luxury fashion photography
- clean environment
- sophisticated composition
- strong negative space
- minimalist typography
- restrained UI

The headline concept:

```text
AFRICAN HERITAGE.
MODERN EXPRESSION.
```

The concept felt more successful when it was:

- cleaner
- less busy
- more spacious
- more fashion-editorial
- less “website template”
- less decorative

---

# 35. HERO DESIGN ITERATION NOTES

An earlier hero concept was more dramatic and divided into panels.

The later concept was preferred.

Preference:

### Later cleaner hero > earlier multi-panel/dense hero

The preferred direction is:

- one cohesive photographic scene
- typography integrated into the composition
- minimal navigation
- subtle story indicator
- subtle scroll cue
- cinematic movement

Not multiple boxed panels.

---

# 36. ABOUT PAGE DIRECTION

A separate discussion involved an About Us page.

The user provided draft copy along the lines of:

```text
Auto Transporter UK
About Us

When your car won't move, we will.

Nobody plans to break down. It happens on the way to work,
on the school run, in the rain, on a motorway hard shoulder
with your hazards on and your heart racing a little...
```

That content belongs to a different project (Auto Transporter UK), not this menswear project.

Do NOT mix the Auto Transporter content into this fashion project.

---

# 37. PRODUCT / STYLE EXPERIENCE

The product page should feel like a luxury fashion catalogue rather than a standard e-commerce PDP.

Potential layout:

```text
Large editorial imagery
        +
Style information
        +
Customization
        +
Measurements
        +
Order via WhatsApp
```

Avoid making it look like:

```text
product image
price
quantity
ADD TO CART
```

The configuration experience is the important part.

---

# 38. STYLE CATEGORIES

Initial style categories discussed:

```text
NATIVE
SUITS
SENATOR
AGBADA
```

Some may overlap depending on the designer's actual catalogue.

The database should support flexible categories.

---

# 39. CUSTOMIZATION OPTIONS

A style can have different configuration options.

Potential fields/options:

- fabric
- colour
- size
- sleeve
- quantity
- fit
- embroidery
- buttons
- collar
- trouser style
- jacket style
- measurements
- special notes

Not every style needs every option.

The data model should be flexible.

---

# 40. MEASUREMENTS

Some garments may require customer measurements.

Potential measurement fields:

```text
Shoulder
Chest
Waist
Hip
Sleeve
Neck
Bicep
Wrist
Trouser waist
Thigh
Knee
Trouser length
Inseam
Height
```

Do not force all measurements for every style.

Measurement requirements should be configurable per style/category.

---

# 41. WHATSAPP ORDERING

The primary conversion action can be:

```text
ORDER VIA WHATSAPP
```

The website generates a structured WhatsApp message.

Example concept:

```text
Hello, I would like to order/inquire about:

Style: [Style Name]
Category: [Category]

Fabric: [Fabric]
Colour: [Colour]
Size: [Size]
Sleeve: [Sleeve]
Quantity: [Quantity]

Measurements:
Shoulder: ...
Chest: ...
Waist: ...

Notes:
[Customer notes]

Reference:
[Enquiry ID]
```

The actual message should be concise enough to be useful in WhatsApp.

---

# 42. SAVE ENQUIRY BEFORE WHATSAPP REDIRECT

Important architecture decision:

Even though the actual conversation happens on WhatsApp, the website should ideally save the enquiry to Supabase first.

Flow:

```text
Customer clicks ORDER VIA WHATSAPP
        ↓
Create enquiry in Supabase
        ↓
Generate enquiry/order reference
        ↓
Build WhatsApp message
        ↓
Open WhatsApp
```

This gives the designer a record of:

- customer
- style
- configuration
- measurements
- date
- enquiry ID
- status

even if the WhatsApp conversation later gets lost.

---

# 43. ENQUIRY STATUS

Potential statuses:

```text
NEW
CONTACTED
QUOTED
CONFIRMED
IN PRODUCTION
COMPLETED
CANCELLED
```

These are internal admin states.

The customer does not necessarily need to see them in V1.

---

# 44. SUPABASE ARCHITECTURE

Recommended backend platform:

**Supabase**

Reasons:

- PostgreSQL
- Auth
- Storage
- row-level security
- server-side functions if needed
- easy Next.js integration
- good fit for a custom dashboard
- low operational complexity for V1

Sanity was considered.

Conclusion:

### Supabase is the better primary backend for this application.

Sanity is more useful as a content management platform.

If the site later becomes heavily editorial/content-driven, Supabase + Sanity could be considered.

But for V1:

```text
Next.js
+
Supabase
```

is sufficient.

---

# 45. RECOMMENDED TECH STACK

Frontend:

```text
Next.js
TypeScript
Tailwind CSS
shadcn/ui (where useful)
```

State/UI:

```text
React state
Zustand if global client state becomes necessary
```

Animation:

```text
GSAP
ScrollTrigger
Optional Lenis
```

Backend:

```text
Supabase
PostgreSQL
Supabase Auth
Supabase Storage
```

Ordering:

```text
WhatsApp deep link
```

Potential utilities:

```text
date-fns
nanoid
```

depending on requirements.

---

# 46. DATABASE CONCEPT

Potential schema:

```text
designers
collections
styles
style_images
style_options
fabrics
colours
customization_options
customers
enquiries
enquiry_items
measurements
```

This is conceptual.

Claude Code should refine the actual normalized schema.

---

# 47. DESIGNERS TABLE

Potential purpose:

Store designer/brand information.

Possible fields:

```text
id
name
brand_name
logo
bio
location
phone
whatsapp_number
email
social_links
created_at
updated_at
```

If this is a single-brand website, the `designers` table could potentially be omitted initially.

Do not over-engineer V1.

---

# 48. COLLECTIONS

Purpose:

Group styles into collections.

Potential fields:

```text
id
name
slug
description
cover_image
season
is_featured
sort_order
created_at
updated_at
```

Examples:

```text
Essentials
Signature
Ceremony
2026 Collection
```

---

# 49. STYLES

Core product/design entity.

Potential fields:

```text
id
collection_id
name
slug
description
category
price
currency
is_featured
has_interactive_story
story_type
status
sort_order
created_at
updated_at
```

Potential category values:

```text
native
agbada
suit
senator
```

---

# 50. STYLE IMAGES

Do NOT store image binaries in Postgres.

Store files in Supabase Storage.

Database stores metadata such as:

```text
id
style_id
storage_path
alt_text
type
sort_order
is_primary
created_at
```

Possible types:

```text
hero
gallery
detail
thumbnail
story_frame
```

---

# 51. SUPABASE STORAGE

Production images should live in:

```text
Supabase Storage
```

not:

```text
Next.js public/assets
```

Reason:

The designer should be able to change/update images without requiring a code deployment.

---

# 52. IMAGE STORAGE ORGANIZATION

A possible organization:

```text
fashion/
  styles/
    agbada/
    suits/
    senator/
    native/
  stories/
    agbada/
    suit/
    senator/
```

For frame sequences:

```text
stories/
  agbada/
    001.webp
    002.webp
    003.webp
    ...
  suit/
    001.webp
    ...
```

The exact storage layout can be changed by Claude Code.

---

# 53. IMAGE UPLOAD REQUIREMENT

The client should NOT need developer intervention to add a new design.

Admin should support:

```text
Add Design
    ↓
Name
Category
Description
Price
Collection
Images
Fabric options
Colour options
Customization options
Interactive story (optional)
    ↓
Publish
```

This is an important requirement.

---

# 54. ADMIN DASHBOARD

The website should eventually have a private admin dashboard.

Potential sections:

```text
Dashboard
Collections
Styles
Fabrics
Colours
Customization Options
Customers
Enquiries
Media
Settings
```

The admin should be able to:

- add styles
- edit styles
- delete/archive styles
- upload images
- assign categories
- assign collections
- set pricing
- configure customization options
- configure story sequences
- view enquiries
- update enquiry status
- manage WhatsApp number
- manage basic brand settings

---

# 55. IMAGE UPLOAD UX

The client is not technical.

The upload interface should be simple.

Example:

```text
STYLE IMAGES

[ + Upload Images ]

Drag and drop multiple images

Primary Image
Gallery
Detail Images
```

For interactive story:

```text
INTERACTIVE STORY
[ Enable ]

Upload story frames
or
Upload sequence
```

Potential future enhancement:

Accept a ZIP containing ordered frames.

Example:

```text
001.webp
002.webp
003.webp
...
```

The backend can validate ordering.

---

# 56. VIDEO-TO-FRAME FUTURE PIPELINE

A possible future workflow:

```text
Admin uploads source video
       ↓
Backend extracts frames
       ↓
Compresses frames
       ↓
Stores frames
       ↓
Frontend uses frame sequence
```

This could be implemented later.

Do not make this mandatory for V1.

---

# 57. IMAGE PERFORMANCE

The image sequences could become large.

Important requirements:

- WebP/AVIF
- sensible dimensions
- compression
- lazy loading where appropriate
- preload only what is necessary
- avoid loading all huge frames at once
- consider mobile-specific sequences
- consider reduced-resolution frames on mobile
- use CDN/cache behavior from Supabase
- decode images efficiently
- monitor memory usage

Do not simply upload 4K/8K JPEGs from a camera.

---

# 58. FRAME PRELOADING STRATEGY

Possible strategy:

### Desktop

Preload a larger number of frames.

### Mobile

Use:

- fewer frames
- smaller dimensions
- potentially a separate sequence

Example:

```text
Desktop:
001–120 at ~1600px

Mobile:
001–080 at ~900px
```

Exact values should be benchmarked.

---

# 59. RESPONSIVE HERO

The cinematic experience must work on:

- desktop
- tablet
- mobile

But mobile does not necessarily need identical composition.

Potential approach:

```text
Desktop:
wide editorial composition

Mobile:
portrait composition
```

The project should generate mobile-specific assets if necessary.

Do not force a wide desktop image to crop badly on mobile.

---

# 60. PERFORMANCE PRIORITY

This website will contain significant visual assets and animation.

Performance is therefore a first-class requirement.

Target:

- fast first meaningful render
- optimized LCP
- minimal JS blocking
- no huge initial frame download
- lazy-load below-the-fold content
- load cinematic assets strategically
- avoid unnecessary React re-renders
- canvas rendering should be efficient
- animation should degrade gracefully

---

# 61. HERO LOADING STRATEGY

Do NOT block the entire website while every animation frame loads.

Possible approach:

```text
Initial hero image
        ↓
Render immediately
        ↓
Preload first frames
        ↓
Begin loading remaining frames
        ↓
Animation becomes progressively complete
```

Potentially show a minimal loading treatment if required.

Avoid a long “Loading 37%...” luxury-site cliché unless it is genuinely necessary.

---

# 62. ACCESSIBILITY

Even though the experience is highly visual:

- semantic HTML
- keyboard navigation
- accessible buttons
- meaningful alt text
- focus states
- reduced-motion support
- sufficient contrast
- no essential information communicated only through animation

Respect:

```css
@media (prefers-reduced-motion: reduce)
```

Users who prefer reduced motion should get a static or simplified experience.

---

# 63. SEO

The site should still be SEO-friendly.

Use:

- Next.js metadata
- semantic headings
- structured content
- descriptive image alt text
- Open Graph images
- proper canonical URLs
- sitemap
- robots.txt
- clean slugs

Potential URLs:

```text
/
 /collections
 /collections/[slug]
 /styles/[slug]
 /about
 /bespoke
 /contact
```

---

# 64. PRODUCT URL EXAMPLE

Example:

```text
/styles/black-silk-senator
```

The page should contain:

- product/style name
- category
- description
- gallery
- price or “enquire”
- available options
- measurements
- order CTA

---

# 65. COLLECTION PAGE

The collection page should feel editorial.

Potential:

```text
COLLECTION

Large featured style
       ↓
Editorial grid
       ↓
Native
Suit
Senator
Agbada
       ↓
Load more / pagination
```

Avoid overly dense 4-column product grids.

The number of columns can change based on art direction.

---

# 66. PRODUCT CARD DESIGN

Product cards should be minimal.

Potential:

```text
IMAGE

STYLE NAME
CATEGORY

```

Price can be shown subtly if appropriate.

Hover can reveal:

```text
VIEW STYLE →
```

Avoid giant “BUY NOW” buttons on every card.

---

# 67. BESPOKE EXPERIENCE

Possible section explaining customization:

```text
CHOOSE YOUR FABRIC
CHOOSE YOUR COLOUR
DEFINE YOUR FIT
ADD YOUR MEASUREMENTS
TELL US WHAT YOU WANT
ORDER VIA WHATSAPP
```

This should visually communicate that the customer is not simply buying a pre-made SKU.

They are commissioning a garment.

---

# 68. PRICE MODEL DISCUSSION

The site can show pricing or use enquiry-based pricing depending on the designer.

If pricing is shown:

```text
From ₦XX,XXX
```

can be appropriate for highly configurable garments.

Alternatively:

```text
ENQUIRE
```

if pricing varies significantly.

The database should support price configuration.

---

# 69. CLIENT / BUSINESS PRICING DISCUSSION

For the developer's project pricing, we discussed positioning this as:

> **Custom Fashion Catalogue & WhatsApp Ordering Platform**

rather than simply:

> “E-commerce website”

Indicative Nigeria pricing discussed:

```text
Starter:
₦350k – ₦500k

Professional:
₦600k – ₦900k

Premium:
₦1m – ₦1.5m+
```

For the exact custom platform described, approximately:

```text
₦750,000
```

was discussed as a reasonable one-off development price.

This is project pricing guidance, not a hard market quote.

---

# 70. RECURRING COSTS

Recurring costs should be separate from the development fee.

Potential client-paid costs:

- domain
- hosting
- Supabase plan
- email service if needed
- third-party services
- maintenance

Potential maintenance/support:

```text
₦50k – ₦100k / month
```

depending on scope.

Major new features should be separately quoted.

---

# 71. POSITIONING THE PROJECT

The client should understand that they are not buying:

> “a website”

They are buying:

> **a custom digital fashion catalogue and ordering platform**

with:

- premium brand presentation
- interactive storytelling
- product catalogue
- customization
- WhatsApp ordering
- enquiry tracking
- client-managed content

This supports the higher project value.

---

# 72. MVP SCOPE

A practical V1 should include:

### Public website

- Home
- Collection
- Style/product pages
- About
- Bespoke/customization information
- Contact

### Core functionality

- style catalogue
- search/filter if needed
- customization
- measurements
- WhatsApp ordering
- enquiry creation

### Admin

- login
- styles CRUD
- image upload
- collection management
- options
- enquiry management

### Interactive

- cinematic hero
- at least one or three featured craft sequences depending on asset readiness

---

# 73. DO NOT OVERBUILD V1

Avoid initially building:

- full payment gateway
- inventory management
- complex cart
- order fulfillment ERP
- delivery tracking
- customer loyalty system
- complex CRM
- multi-vendor marketplace
- advanced analytics platform
- elaborate CMS

The designer's main workflow is:

```text
Discover
Customize
Enquire
WhatsApp
```

Keep V1 focused.

---

# 74. AUTHENTICATION

Admin authentication can use:

```text
Supabase Auth
```

Customers do not necessarily need accounts for V1.

Guest ordering is preferable for reducing friction.

The website should not force:

```text
Sign up
Verify email
Login
```

before a customer can enquire.

---

# 75. CUSTOMER RECORDS

A customer can be identified through:

- name
- phone number
- WhatsApp number
- email (optional)

Potential customer table:

```text
id
name
phone
email
created_at
updated_at
```

Enquiries can reference customers.

---

# 76. ENQUIRY DATA

Potential enquiry structure:

```text
id
customer_id
style_id
status
notes
total_estimate
created_at
updated_at
```

Enquiry item:

```text
id
enquiry_id
style_id
quantity
configuration_json
measurements_json
notes
```

Using JSON for highly variable configuration can be useful.

Claude should determine the best normalized/hybrid structure.

---

# 77. WHY FLEXIBLE CONFIGURATION MATTERS

Different garments have different requirements.

Example:

### Senator

```text
fabric
colour
size
sleeve
trouser
measurements
```

### Suit

```text
fabric
colour
lapel
button count
trouser cut
jacket fit
measurements
```

### Agbada

```text
fabric
embroidery
colour
cap
inner outfit
measurements
```

Do not hard-code every possible field into one massive product table.

Use configurable options.

---

# 78. WHATSAPP MESSAGE GENERATION

The message should be generated programmatically.

Concept:

```ts
const message = `
Hello, I would like to enquire about ${style.name}.

Style: ${style.name}
Category: ${style.category}
Fabric: ${configuration.fabric}
Colour: ${configuration.colour}
...
`;
```

Encode it with:

```ts
encodeURIComponent(message)
```

Then open:

```text
https://wa.me/[NUMBER]?text=[ENCODED_MESSAGE]
```

The actual implementation should validate the WhatsApp number and handle mobile/desktop appropriately.

---

# 79. ENQUIRY ID

Generate an easy reference.

Example:

```text
MF-2026-00482
```

or:

```text
ORD-8F2K7
```

This can appear in the WhatsApp message:

```text
Reference: MF-2026-00482
```

This helps the designer identify the enquiry.

---

# 80. ADMIN ENQUIRY VIEW

Potential table:

```text
Reference
Customer
Style
Date
Status
Amount
```

Clicking an enquiry opens:

```text
Customer information
Selected style
Configuration
Measurements
Notes
Timestamp
WhatsApp action
Status history
```

---

# 81. FUTURE POSSIBILITIES

Potential future features:

- customer accounts
- online deposits
- payment gateway
- order tracking
- appointment booking
- measurement profiles
- saved favourites
- wishlist
- personalized recommendations
- AI style assistant
- AI visual try-on
- automated WhatsApp notifications
- delivery tracking
- analytics
- customer segmentation

These are NOT V1 requirements.

---

# 82. VISUAL CONTENT STRATEGY

The quality of photography is critical.

The website's perceived quality will be heavily determined by:

```text
Photography
+
Typography
+
Whitespace
+
Motion
```

not by the number of UI components.

Spend more effort on:

- model consistency
- garment details
- lighting
- composition
- color grading
- fabric texture

than on decorative UI.

---

# 83. IMAGE ART DIRECTION

Desired photography:

- Black male models
- confident but natural posture
- editorial fashion photography
- premium studio/location
- cinematic lighting
- realistic skin texture
- realistic fabrics
- sophisticated styling
- no exaggerated AI look
- no distorted hands
- no strange garment construction
- no excessive jewelry
- no cliché poses

---

# 84. MODEL CONSISTENCY

For the three hero models, establish character reference sheets.

For each model:

```text
Model ID
Face reference
Hair
Approximate age range
Build
Skin tone
Wardrobe
Shoes
Accessories
Pose style
```

Keep the character description consistent across prompts.

---

# 85. CAMERA CONSISTENCY

Hero keyframes should ideally maintain:

- same camera height
- same lens feel
- same perspective
- same background
- same lighting
- same crop
- same horizon

unless a deliberate camera move is part of the animation.

This will make interpolation much easier.

---

# 86. CRAFT STORY ART DIRECTION

For the fabric-to-form sequence:

The camera can be closer and more tactile.

Possible visual progression:

```text
fabric roll / raw fabric
↓
fabric texture close-up
↓
tailor's pattern
↓
cutting
↓
needle / stitching
↓
garment emerging
↓
finished garment
↓
model wearing it
```

The sequence should emphasize:

- hands
- fabric
- texture
- precision
- construction
- craftsmanship

---

# 87. SEPARATION BETWEEN HERO AND CRAFT

Hero should be:

```text
bold
cinematic
identity-driven
fashion editorial
```

Craft section should be:

```text
tactile
detailed
process-driven
intimate
```

They should feel related but not identical.

---

# 88. SECTION TRANSITIONS

Transitions should be subtle.

Avoid:

- giant wipes
- flashy gradients
- unnecessary 3D transitions
- excessive parallax
- animation for animation's sake

Preferred:

```text
fade
subtle translation
image scale
typographic reveal
masking
scroll-linked composition
```

---

# 89. MICRO-INTERACTIONS

Potential subtle interactions:

- image hover scale
- text underline/reveal
- arrow movement
- menu transitions
- filter transitions
- image crossfade
- button state transitions
- subtle cursor interaction on desktop

Everything should remain restrained.

---

# 90. CURSOR EFFECTS

A custom cursor could be considered later.

Do not add one by default.

A premium site does not automatically need a custom cursor.

If implemented, it should be subtle and useful.

---

# 91. MOBILE EXPERIENCE

Mobile is not just a smaller desktop.

Need to consider:

- vertical compositions
- touch interactions
- reduced frame count
- lower image resolution
- sticky order CTA if useful
- simplified navigation
- simplified animations
- reduced motion
- WhatsApp opening directly

Potential mobile bottom CTA:

```text
ORDER VIA WHATSAPP
```

only if it improves usability.

---

# 92. ADMIN MOBILE

The admin dashboard does not need to be optimized like the public marketing site initially.

Desktop-first admin is acceptable.

But it should remain responsive enough for basic management.

---

# 93. PROJECT FOLDER STRUCTURE — CONCEPT

Potential Next.js structure:

```text
src/
  app/
    page.tsx
    collections/
    styles/
    about/
    bespoke/
    contact/
    admin/

  components/
    layout/
    navigation/
    hero/
    collection/
    style/
    configurator/
    whatsapp/
    story/
    canvas/
    admin/

  lib/
    supabase/
    whatsapp/
    images/
    utils/

  hooks/
    useScrollStory.ts
    useImageSequence.ts
    useStyleConfiguration.ts

  stores/
    useConfiguratorStore.ts

  types/
    style.ts
    collection.ts
    enquiry.ts
```

This is a starting point.

Claude Code should improve it based on the final architecture.

---

# 94. HERO COMPONENT CONCEPT

Potential component structure:

```text
<CinematicHero>
  <HeroNavigation />
  <HeroCanvas />
  <HeroCopy />
  <HeroScrollCue />
  <HeroStoryIndicator />
</CinematicHero>
```

The canvas handles visual animation.

Text should remain HTML for accessibility and SEO.

Do NOT render essential text inside generated images.

---

# 95. IMAGE SEQUENCE HOOK

Potential hook:

```ts
useImageSequence({
  frames,
  progress,
  canvasRef,
})
```

Responsibilities:

- preload
- decode
- render
- frame indexing
- cleanup
- resize handling

---

# 96. SCROLL STORY HOOK

Potential:

```ts
useScrollStory({
  triggerRef,
  frameCount,
  duration,
})
```

This can abstract ScrollTrigger.

Avoid coupling the entire application to animation implementation.

---

# 97. FEATURED STORY COMPONENT

Potential:

```text
<FeaturedCraftStory
  title="The Making of the Senator"
  frames={...}
/>
```

Reusable for:

```text
Agbada
Suit
Senator
```

This allows the same component to power all three stories.

---

# 98. STORY DATA MODEL

Potential:

```ts
type Story = {
  id: string
  styleId: string
  title: string
  description?: string
  frames: StoryFrame[]
  enabled: boolean
}

type StoryFrame = {
  index: number
  storagePath: string
}
```

Actual schema can be relational.

---

# 99. STYLE CONFIGURATOR

Conceptual UI:

```text
STYLE NAME

[Large image]

DESCRIPTION

FROM ₦XXX

FABRIC
[Fabric options]

COLOUR
[Colour options]

SIZE
[Size options]

SLEEVE
[Options]

MEASUREMENTS
[Open measurement form]

NOTES
[Textarea]

QUANTITY
[- 1 +]

--------------------

ORDER VIA WHATSAPP
```

The exact UI should feel luxurious, not like a generic form.

---

# 100. CONFIGURATION UX

Use progressive disclosure.

Don't dump 20 fields on the customer at once.

Potential sequence:

```text
Choose fabric
      ↓
Choose colour
      ↓
Choose fit/details
      ↓
Size
      ↓
Measurements if needed
      ↓
Notes
      ↓
Review
      ↓
WhatsApp
```

---

# 101. CONFIGURATION SUMMARY

Before WhatsApp:

```text
YOUR SELECTION

Style       Senator 04
Fabric      Italian Wool
Colour      Ivory
Fit         Tailored
Sleeve      Long
Size        42
Quantity    1

Measurements
...

Notes
...

[ORDER VIA WHATSAPP]
```

This reduces errors.

---

# 102. ERROR HANDLING

Important cases:

- image fails to load
- frame fails
- Supabase unavailable
- enquiry creation fails
- WhatsApp unavailable
- invalid configuration
- missing required measurement
- upload failure

The user should never lose their configuration unnecessarily.

Persist temporary configuration in client state/localStorage if appropriate.

---

# 103. ANALYTICS

Potential future analytics:

- page views
- style views
- configuration starts
- configuration completions
- WhatsApp clicks
- enquiry conversion
- popular styles
- popular fabrics
- popular colours

V1 can start with basic analytics only.

---

# 104. SECURITY

Admin must be protected.

Use:

```text
Supabase Auth
+
Row Level Security
```

Storage policies should ensure only authorized admin users can upload/manage private assets.

Public style images can be publicly readable if appropriate.

Enquiries must not be publicly readable.

---

# 105. SUPABASE STORAGE SECURITY

Conceptual:

```text
public style assets
```

can be public.

But:

```text
customer measurements
enquiries
customer information
```

must be protected.

Never expose private customer data through client-side unrestricted queries.

---

# 106. DEPLOYMENT

Potential:

```text
Next.js
→ Vercel
```

or equivalent.

Supabase:

```text
Supabase hosted project
```

Domain:

```text
custom domain
```

The exact deployment platform can be decided later.

---

# 107. ENVIRONMENT VARIABLES

Likely:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
NEXT_PUBLIC_WHATSAPP_NUMBER
```

Never expose the service role key to the browser.

---

# 108. CONTENT MANAGEMENT PRINCIPLE

The developer should not have to edit code to:

- add a style
- change an image
- change a price
- add a fabric
- add a colour
- update a collection

These should eventually be admin-controlled.

---

# 109. BRAND SETTINGS

Potential admin settings:

```text
Brand name
Logo
Primary WhatsApp number
Email
Phone
Address
Instagram
TikTok
Facebook
Footer text
Social links
```

---

# 110. SOCIAL MEDIA

Potential social links:

- Instagram
- TikTok
- Facebook

Only show channels the designer actually uses.

---

# 111. FOOTER

Possible footer structure:

```text
LOGO

Collections
Bespoke
About
Contact

WhatsApp
Instagram

Lagos, Nigeria

© 2026 Brand Name
```

Keep it minimal.

---

# 112. COPYWRITING STYLE

The copy should be:

- confident
- concise
- sophisticated
- modern
- emotionally controlled
- not overly salesy

Avoid generic phrases like:

```text
We are the best tailor in Nigeria!
```

Prefer language about:

- craft
- form
- identity
- precision
- expression
- detail
- heritage
- modernity

---

# 113. POTENTIAL BRAND LANGUAGE

Conceptual language explored:

```text
AFRICAN HERITAGE.
MODERN EXPRESSION.
```

Other thematic vocabulary:

```text
FORM
CRAFT
IDENTITY
PRECISION
HERITAGE
TAILORING
BESPOKE
SIGNATURE
```

These are creative directions, not final copy.

---

# 114. DEVELOPMENT STRATEGY

Recommended implementation order:

### Phase 1 — Foundation

- Next.js
- TypeScript
- Tailwind
- Supabase
- routing
- global styles
- typography
- theme tokens

### Phase 2 — Static visual prototype

Build:

- navigation
- hero
- collection
- style page
- footer

Use placeholder/local images initially.

### Phase 3 — Hero animation prototype

Build:

- canvas
- image sequence loader
- ScrollTrigger
- pinned section
- frame mapping
- 5–7 keyframe prototype

### Phase 4 — Craft story

Build reusable story component.

### Phase 5 — Supabase

Build:

- schema
- storage
- queries
- admin auth

### Phase 6 — Admin

Build:

- styles
- collections
- images
- options
- stories

### Phase 7 — Configurator

Build:

- option selection
- measurements
- notes
- summary

### Phase 8 — WhatsApp

Build:

- enquiry creation
- reference ID
- WhatsApp message generation
- redirect

### Phase 9 — Optimization

- image compression
- preload strategy
- mobile optimization
- SEO
- accessibility
- analytics
- testing

---

# 115. FIRST THING CLAUDE CODE SHOULD DO

Do NOT immediately generate the entire website.

First:

1. Read this document.
2. Analyze the requirements.
3. Identify ambiguities.
4. Propose the project architecture.
5. Propose database schema.
6. Propose component architecture.
7. Propose the animation architecture.
8. Identify technical risks.
9. Create a phased implementation plan.
10. Then begin with the foundation.

The hero animation should be prototyped early because it is the highest-risk/highest-impact interaction.

---

# 116. CLAUDE CODE INSTRUCTION — IMPORTANT

Claude should treat the visual experience as a first-class requirement.

Do not build:

```text
generic Tailwind landing page
```

and then add animation afterward.

Instead, design the architecture around:

```text
editorial layout
+
cinematic imagery
+
scroll-driven storytelling
+
premium typography
```

---

# 117. DO NOT OVERUSE COMPONENT LIBRARIES

shadcn/ui is useful for:

- dialogs
- forms
- inputs
- dropdowns
- admin tables
- sheets
- alerts

But the public website should NOT look like a shadcn demo.

The fashion UI should be custom-designed.

---

# 118. DESIGN TOKENS

Create centralized tokens.

Conceptual:

```css
--color-ivory: #F4F1EB;
--color-black: #111111;
--color-taupe: #A39B8F;
--color-brown: #332A23;
```

Typography:

```css
--font-display
--font-sans
```

Spacing:

```text
4
8
12
16
24
32
48
64
96
128
```

Use a consistent spacing system.

---

# 119. BORDER RADIUS

The public fashion site should avoid excessive rounded UI.

Use:

- small radii where useful
- square/soft editorial shapes
- restrained corners

Forms/admin can be more conventional.

Do not make every element a pill.

---

# 120. BUTTON STYLE

Buttons should be understated.

Example:

```text
EXPLORE COLLECTION →
```

or:

```text
ORDER VIA WHATSAPP →
```

Potential treatment:

- black background on ivory
- ivory background on black
- thin border secondary button
- minimal arrow animation

Avoid huge pills.

---

# 121. IMAGE GRIDS

Editorial image layouts can use:

- asymmetric grid
- large hero image
- small supporting image
- full-bleed image
- whitespace

But do not make every section asymmetrical just for novelty.

---

# 122. SECTION HEADINGS

Large editorial headings can be used.

Example:

```text
THE SIGNATURE
COLLECTION
```

or:

```text
MADE
WITH
INTENTION.
```

Use line breaks intentionally.

---

# 123. SCROLL-BASED TYPOGRAPHY

Text can subtly move or reveal with the story.

But typography should never overpower the models.

Potential:

```text
01 / NATIVE
```

appears during hero sequence.

---

# 124. LOADING / TRANSITION

The first visit may require asset preparation.

Potential subtle transition:

```text
brand mark
```

or:

```text
minimal line / progress indicator
```

Do not build an elaborate loading animation unless required.

---

# 125. BROWSER COMPATIBILITY

Test at minimum:

- Chrome desktop
- Safari desktop
- Safari iOS
- Chrome Android

Canvas/image sequence behavior must be tested across browsers.

---

# 126. REDUCED MOTION

If reduced motion is enabled:

Replace the cinematic scroll sequence with:

- static hero composition
- subtle fade
- normal scrolling

Do not force intense animation.

---

# 127. FAILURE MODE FOR HERO

If animation frames fail to load:

The hero should still show:

```text
static hero image
+
headline
+
CTA
```

The website must remain usable.

---

# 128. FRAME GENERATION — PRACTICAL APPROACH

The current recommended creative process:

### Step 1

Generate one perfect hero scene.

### Step 2

Generate the three characters separately/reference them.

### Step 3

Create keyframes.

### Step 4

Validate visual consistency.

### Step 5

Generate/interpolate intermediate states.

### Step 6

Convert to optimized frame sequence.

### Step 7

Integrate into Canvas.

This avoids wasting time generating hundreds of bad frames.

---

# 129. IMAGE GENERATION PROMPTING PRINCIPLE

Prompts should specify:

- subject
- clothing
- ethnicity/appearance
- environment
- camera
- lens feel
- lighting
- composition
- pose
- mood
- realism
- editorial fashion photography
- consistency/reference requirements

Avoid vague prompts like:

```text
make a luxury African fashion website hero
```

Instead specify the scene precisely.

---

# 130. HERO FRAME REFERENCES

The keyframes should preserve:

```text
same location
same camera
same lighting
same color grade
same model
same garment
```

Only the intended motion should change.

For example:

### Frame A

Agbada man standing.

### Frame B

Same man, same location, torso beginning to lower.

### Frame C

Same man seated.

Nothing else should randomly change.

---

# 131. CHARACTER ENTRANCE

For the Suit man:

```text
not visible
      ↓
partial entrance
      ↓
walking
      ↓
full body visible
      ↓
final position
```

For Senator:

```text
not visible
      ↓
partial entrance
      ↓
walking
      ↓
full body visible
      ↓
final position
```

This gives enough intermediate states to create believable motion.

---

# 132. FINAL HERO COMPOSITION

The final arrangement should not feel crowded.

Three people must have:

- distinct silhouettes
- clear garment visibility
- enough breathing room
- balanced visual weight

The final composition should still look like a fashion campaign image.

---

# 133. HERO CTA TIMING

The CTA can be visible from the beginning, or progressively become more prominent.

Preferred:

- headline visible early
- CTA visible
- scroll cue visible
- visual story changes behind/around it
- final CTA remains available

Do not hide the primary action for too long.

---

# 134. HERO EXIT

After the final three-person composition:

```text
final hero
   ↓
subtle fade/transition
   ↓
brand/craft section
```

The exit should feel intentional.

Avoid abrupt snapping to the next section.

---

# 135. CRAFT STORY IMPLEMENTATION

Reusable component:

```text
<ScrollImageSequence />
```

Props:

```ts
frames
title
description
duration
mobileFrames
desktopFrames
```

Could be used for:

```text
Agbada story
Suit story
Senator story
```

---

# 136. STORY SECTION LAYOUT

Possible:

```text
-----------------------------------------
|                                       |
|       LARGE CANVAS                    |
|                                       |
|                                       |
|  FROM FABRIC                          |
|  TO FORM                              |
|                                       |
|  description                         |
|                                       |
-----------------------------------------
```

Text can remain fixed while visual transforms.

---

# 137. PINNED STORY

Typical GSAP approach:

```text
section enters viewport
      ↓
pin section
      ↓
user scrolls
      ↓
animation progresses
      ↓
animation completes
      ↓
section unpins
      ↓
normal page scrolling continues
```

This is the desired behavior.

---

# 138. FRAME RATE

Do not assume we need 60 unique frames per second.

The visual can still feel smooth with a reasonable frame sequence depending on:

- scroll speed
- frame interpolation
- image dimensions
- animation length

The exact frame count should be determined after testing.

---

# 139. IMAGE SEQUENCE MEMORY

Hundreds of full-resolution images can consume significant memory.

Potential solutions:

- lower-resolution frames
- progressive loading
- decode only nearby frames
- separate mobile sequence
- use compressed WebP
- dispose of unused ImageBitmap objects where appropriate
- use a sliding preload window

Claude Code should explicitly consider this.

---

# 140. POSSIBLE OPTIMIZATION: IMAGEBITMAP

A more advanced implementation could use:

```ts
createImageBitmap()
```

for efficient decoded image handling.

But benchmark before introducing unnecessary complexity.

---

# 141. POTENTIAL FRAME MANIFEST

Instead of hardcoding frames:

```json
{
  "story": "agbada",
  "frameCount": 120,
  "frames": [
    "/stories/agbada/001.webp",
    "/stories/agbada/002.webp"
  ]
}
```

Supabase metadata can generate the manifest dynamically.

---

# 142. ADMIN STORY UPLOAD

Admin should ideally support:

```text
Story:
[Enable]

Desktop frames:
[Upload]

Mobile frames:
[Upload]

Sequence order:
001 → 002 → 003 ...
```

Optional:

```text
Story title
Story description
```

---

# 143. FUTURE AI PIPELINE

Potential future automated workflow:

```text
Upload video
      ↓
AI / server extracts frames
      ↓
AI checks frame consistency
      ↓
Compress
      ↓
Generate manifest
      ↓
Publish story
```

This is future scope.

---

# 144. PROJECT SUCCESS CRITERIA

The website succeeds if a visitor feels:

> “This is a serious African fashion brand.”

rather than:

> “This is a tailor's website.”

The visitor should immediately understand:

- what the brand represents
- what styles are available
- how the garments are made
- how to customize
- how to contact/order

while experiencing something visually memorable.

---

# 145. CORE DESIGN TEST

At every stage ask:

```text
Does this look like a luxury fashion house?
```

If not, simplify.

---

# 146. CORE UX TEST

At every stage ask:

```text
Can a customer quickly go from
discovery → style → configuration → WhatsApp?
```

If not, simplify the flow.

---

# 147. CORE TECHNICAL TEST

At every animation decision ask:

```text
Does this improve the experience enough
to justify the performance cost?
```

If not, remove it.

---

# 148. BUILD PHILOSOPHY

The project should prioritize:

```text
ART DIRECTION
>
TYPOGRAPHY
>
PHOTOGRAPHY
>
MOTION
>
UX
>
TECHNOLOGY
```

Technology should enable the experience, not become the visual experience.

---

# 149. CURRENT TOOLING POSITION

Available now:

```text
GPT
Claude
Next.js
TypeScript
Supabase
GSAP
ScrollTrigger
```

Optional later:

```text
Higgsfield
Lenis
Three.js
additional AI asset tools
```

No Higgsfield subscription is required to begin.

---

# 150. IMMEDIATE NEXT STEPS

Recommended next sequence:

## STEP 1 — Establish brand identity

Get:

- brand name
- logo
- actual brand colors if available
- designer name
- WhatsApp number
- Instagram
- location
- actual categories
- actual collection names

## STEP 2 — Build visual design system

Define:

- fonts
- colors
- spacing
- button style
- navigation
- typography hierarchy

## STEP 3 — Generate hero keyframes

Create:

```text
Agbada standing
Agbada sitting
Suit entering
Suit established
Senator entering
Final composition
```

## STEP 4 — Prototype hero

Implement:

```text
Canvas
+
5–7 keyframes
+
GSAP ScrollTrigger
```

## STEP 5 — Validate

Test:

- desktop
- mobile
- scroll speed
- frame smoothness
- visual consistency

## STEP 6 — Expand animation

Only after validation:

```text
5–7 keyframes
→ dense frame sequence
```

## STEP 7 — Build rest of website

Then:

```text
collection
style pages
configurator
WhatsApp
Supabase
admin
```

---

# 151. CLAUDE CODE MASTER DIRECTIVE

When Claude Code receives this file, it should follow this high-level directive:

> Build a premium, editorial Nigerian/African menswear fashion platform. Do not create a generic e-commerce template. The visual identity must feel like a modern luxury fashion house. The homepage must prioritize art direction, typography, cinematic imagery, and scroll-driven storytelling. The hero contains a cinematic three-character scroll sequence: Agbada man standing → sitting → Suit man enters → Senator man enters → final three-person composition. A separate craft section uses scroll-driven image sequences to show fabric transforming into a finished garment. The website uses Next.js + TypeScript, Supabase, GSAP + ScrollTrigger, and HTML Canvas for image sequences. The catalogue allows configurable styles and customization, while the primary ordering flow is a structured WhatsApp enquiry. Admin users need to manage styles, collections, images, customization options, stories, and enquiries. Do not overbuild V1. Performance, responsive behavior, accessibility, SEO, and reduced-motion support are first-class requirements.

---

# 152. DO NOT CHANGE THESE CORE CONCEPTS WITHOUT A REASON

The following are core project decisions:

1. Premium luxury-fashion-house aesthetic.
2. African/Nigerian menswear as the subject.
3. Three-man cinematic hero.
4. Scroll controls the hero story.
5. Hero is an image sequence/canvas experience, not a conventional embedded video.
6. Separate fabric-to-form craft interaction.
7. Only selected/featured styles receive interactive craft stories.
8. Supabase is the primary backend.
9. Images are stored in Supabase Storage.
10. Admin manages catalogue/media.
11. Customers do not need accounts for V1.
12. WhatsApp is the primary conversion/order channel.
13. Enquiry is saved before WhatsApp redirect where possible.
14. GSAP + ScrollTrigger is the preferred scroll-animation implementation.
15. Start with a small keyframe proof of concept before generating a dense frame sequence.
16. Performance must be treated as a core requirement.
17. The site must remain elegant and restrained rather than becoming an animation showcase.

---

# 153. FINAL MENTAL MODEL

The entire site can be understood as:

```text
                BRAND
                  │
                  ▼
        ┌───────────────────┐
        │  CINEMATIC HERO   │
        │                   │
        │  Who are we?      │
        └─────────┬─────────┘
                  │
                  ▼
        ┌───────────────────┐
        │   CRAFT STORY     │
        │                   │
        │  How do we make?  │
        └─────────┬─────────┘
                  │
                  ▼
        ┌───────────────────┐
        │    COLLECTION     │
        │                   │
        │  What can I get?  │
        └─────────┬─────────┘
                  │
                  ▼
        ┌───────────────────┐
        │  STYLE / CONFIG   │
        │                   │
        │  What do I want?  │
        └─────────┬─────────┘
                  │
                  ▼
        ┌───────────────────┐
        │     WHATSAPP      │
        │                   │
        │  Let's make it.   │
        └───────────────────┘
```

That is the core product experience.

---

# 154. IMPORTANT CONTEXT FOR FUTURE CONVERSATIONS

The user wants to build this themselves and is comfortable with frontend engineering.

Therefore, future technical recommendations can assume familiarity with:

- React
- Next.js
- TypeScript
- state management
- APIs
- frontend architecture
- animation libraries
- cloud services

Explanations should still be precise, but do not unnecessarily explain basic frontend concepts.

The user prefers direct recommendations and practical implementation guidance.

---

# 155. END STATE

The final product should feel like a **digital flagship store for an African fashion house**.

Not merely:

```text
a website
```

but:

```text
a visual brand experience
+
digital catalogue
+
bespoke configurator
+
WhatsApp commerce layer
+
lightweight enquiry management platform
```

The most distinctive differentiator is the combination of:

```text
Luxury editorial art direction
+
cinematic scroll storytelling
+
African menswear
+
custom configuration
+
WhatsApp ordering
```

That combination should remain at the center of the build.
