# Atelier Bespoke Menswear — Product & Website Brief

## 1. Vision

Build a premium, highly interactive bespoke menswear website combining:

- Luxury editorial art direction
- African contemporary fashion
- Product discovery
- Bespoke tailoring
- Direct WhatsApp conversion
- Customer-generated testimonials and stories
- A scalable catalogue powered by Supabase

The website is not a static portfolio and is not architected around only three collections.

**Native, Suits, and Senator are the initial showcased collections, not the limits of the catalogue.**

The architecture must support many collections, products, media-heavy galleries, pricing, customer stories, and future interactive experiences without requiring a frontend redesign.

---

## 2. Core Product Philosophy

The website should move visitors through:

**Admiration → Discovery → Desire → Conversation → Conversion**

The visual experience should make the brand feel premium and editorial, while every relevant point should provide an obvious next action.

The site should answer:

> “I like this. What can I do next?”

Possible next actions:

- View the piece
- View the collection
- See the price
- Negotiate on WhatsApp
- Book a fitting
- Request a bespoke piece
- Save/share the piece

---

## 3. Brand Direction

The existing visual identity is the foundation.

### Aesthetic

- Premium
- Editorial
- Cinematic
- Minimal
- Sophisticated
- African contemporary
- Bespoke
- Tactile
- Warm
- Architectural
- Restrained

Avoid:

- Generic SaaS styling
- Excessive cards
- Excessive rounded containers
- Loud gradients
- Cluttered interfaces
- Generic e-commerce layouts
- Unnecessary decoration

The website should feel closer to a high-end fashion editorial / digital showroom than a conventional online store.

---

## 4. Homepage Strategy

The homepage should be **curated, not exhaustive**.

Do not display every collection and every product on the homepage.

The homepage introduces the brand, tells its story, showcases selected pieces, and provides clear paths into the full catalogue.

Recommended sections:

1. Hero
2. Craft / From Fabric to Form
3. Featured Collections
4. Featured Pieces
5. Craft / Process
6. Client Stories
7. Journal / Stories
8. Bespoke / Book a Fitting
9. Footer

Use “View All”, “Explore All”, and similar CTAs to lead users into the larger catalogue.

---

## 5. Hero Section

Current hero direction:

**African Heritage.  
Modern Expression.**

The hero introduces the initial categories:

- Native
- Suits
- Senator

The hero remains cinematic and editorial.

The three hero garments are the initial visual introduction to a much larger catalogue.

---

## 6. Craft Section — “From Fabric to Form”

The second major section is an interactive craftsmanship experience.

Concept:

> Show the transformation from material to finished garment.

The section uses:

- Fabric/material layer
- Finished garment layer
- Vertical draggable comparison line
- Circular drag handle
- Editorial copy
- Collection navigation
- Craft process navigation
- CTA

The slider is a genuine interaction.

Initial state can show approximately:

**75% fabric / 25% finished form**

Dragging horizontally reveals the finished garment.

The experience should feel like peeling back the material to discover the finished garment.

The same reusable interaction supports:

- Native
- Suits
- Senator
- Future collections

The component should be data-driven.

---

## 7. Collection Architecture

The system must support many collections.

Do NOT create separate product systems such as:

```text
native_products
suit_products
senator_products
```

Use generic models.

Conceptually:

```text
collections
products
product_images
categories
testimonials
testimonial_media
```

### Collections

```text
id
name
slug
description
hero_image
featured
sort_order
```

### Products

```text
id
collection_id
name
slug
description
price
currency
featured
available
whatsapp_enabled
created_at
```

### Product media

```text
id
product_id
image_url
type
sort_order
```

Potential media types:

- hero
- gallery
- detail
- fabric
- model

The exact schema can evolve.

The principle is:

**Content is data-driven.**

Adding a collection must not require a new frontend implementation.

---

## 8. Initial Collections

### Native

Traditional African expression interpreted through contemporary tailoring.

Current hero representation:

Brown patterned / embroidered Agbada.

### Suits

Modern tailoring, precision, confidence.

Current hero representation:

Dark tailored suit.

### Senator

Modern heritage and refined traditional tailoring.

Current hero representation:

White / cream Senator outfit with detailed embroidery.

These are the initial collections only.

The architecture should support future collections such as:

- Agbada
- Kaftan
- Senator
- 2-piece suits
- 3-piece suits
- Shirts
- Trousers
- Jackets
- Traditional sets
- Contemporary pieces
- Limited collections
- Seasonal collections

---

## 9. Featured Collections

Homepage collection showcase:

### OUR COLLECTIONS

**Distinct Styles.  
One Standard.**

Initially show:

- Native
- Suits
- Senator

Then:

**EXPLORE ALL COLLECTIONS →**

The homepage should pull featured collections dynamically from Supabase.

If more collections are added later, the full catalogue grows without forcing the homepage to display everything.

---

## 10. Full Collections Page

Create:

```text
/collections
```

This is the complete collection discovery experience.

Potential navigation:

```text
All
Native
Suits
Senator
Agbada
Kaftan
...
```

Individual collections:

```text
/collections/[collection]
```

The design must scale gracefully as collections increase.

---

## 11. Product Discovery

Products should have their own routes.

Examples:

```text
/collections/native/heritage-agbada
/collections/suits/midnight-executive
/collections/senator/modern-heritage
```

Product pages should support:

- Product name
- Price
- Currency
- Image gallery
- Product description
- Fabric information
- Craft details
- Fit information
- Availability
- Bespoke information
- WhatsApp CTA
- Book fitting CTA
- Share action
- Save action

The product page should remain editorial and premium rather than looking like a generic marketplace.

---

## 12. WhatsApp Conversion

WhatsApp is a major conversion channel.

Relevant products should have contextual CTAs:

```text
NEGOTIATE ON WHATSAPP →
```

or:

```text
ENQUIRE ON WHATSAPP →
```

or:

```text
BOOK A FITTING →
```

The WhatsApp action must know which product the customer is viewing.

Example generated message:

```text
Hello Atelier,

I’m interested in the Heritage Agbada.

Price: ₦450,000

I’d like to discuss this piece.
```

The message may also include the product URL.

For fittings:

```text
Hello Atelier,

I’d like to book a fitting for the Heritage Agbada.

Product:
Heritage Agbada
```

The goal is to minimize friction between:

**I like this → I want this → I contact Atelier**

---

## 13. Pricing

Products should support:

- Price
- Currency
- Optional “starting from” pricing
- Availability

The system should remain flexible because bespoke pieces may require negotiation.

The primary conversion may be:

**Product → WhatsApp conversation → Negotiation → Fitting / Purchase**

---

## 14. Bespoke / Fitting Experience

Support a clear bespoke journey.

Potential actions:

```text
BOOK A FITTING
```

```text
REQUEST A BESPOKE PIECE
```

Future bespoke workflows may include:

```text
Garment
↓
Fabric
↓
Colour
↓
Fit
↓
Additional details
↓
WhatsApp
```

The current architecture should not prevent this.

---

## 15. Client Stories / Testimonials

Create a richer **Client Stories** system instead of static generic testimonials.

Customers can submit:

- Name
- Story/testimonial
- Multiple images
- Videos
- Product/collection used
- Optional social handle
- Optional contact information

Public presentation:

```text
WORN BY OUR CLIENTS

Real pieces.
Real people.
Real stories.
```

A story may contain:

- Customer name
- Multiple photos
- Video
- Testimonial
- Collection/product
- Location
- Date

---

## 16. Loginless Testimonial Submission

Customers should not need accounts.

Flow:

```text
SHARE YOUR STORY
        ↓
Upload images/videos
        ↓
Name
        ↓
Story
        ↓
Optional product
        ↓
Submit
        ↓
Pending moderation
        ↓
Approved
        ↓
Published
```

The customer-facing experience should be simple.

---

## 17. Testimonial Moderation

Public uploads should not automatically become public.

Use statuses such as:

```text
pending
approved
rejected
```

An admin interface should allow:

- Review submission
- View media
- Read testimonial
- Associate product/collection
- Approve
- Reject

Only approved submissions are displayed publicly.

---

## 18. Supabase Storage

Supabase should store:

- Product images
- Collection imagery
- Fabric images
- Garment assets
- Testimonial images
- Testimonial videos
- Journal media

Potential storage organization:

```text
collections/
products/
testimonials/
journal/
```

Use predictable relationships between database records and storage paths.

Optimize image delivery, responsive sizing, lazy loading, and modern formats.

---

## 19. Product Media

A product may eventually have:

- Hero image
- Multiple gallery images
- Fabric close-up
- Garment image
- Detail shots
- Model photography
- Video
- Future interactive/360 media

The data model must not assume one image per product.

---

## 20. Client Story Media

Testimonials must support multiple media items.

Example:

```text
testimonial
    ├── image
    ├── image
    ├── video
    ├── image
    └── image
```

The frontend should support mixed media galleries.

---

## 21. Featured Products

Homepage can include:

### FEATURED PIECES

Show a limited editorial selection, e.g. 4–6 products.

Then:

**VIEW ALL PIECES →**

Products should be selected dynamically through a `featured` flag or equivalent editorial configuration.

The homepage remains curated while the catalogue can grow indefinitely.

---

## 22. Search and Discovery

Leave room for:

- Product search
- Collection filtering
- Category filtering
- Price filtering
- Availability filtering
- Featured/new arrivals
- Future sorting

These do not all need to be implemented immediately, but the architecture must not block them.

---

## 23. Save / Share

Consider:

**♡ SAVE**

and:

**SHARE**

Saving can initially use local storage without authentication.

Sharing should support:

- WhatsApp
- Copy link
- Social platforms

The saved-products experience can later become account-based if needed.

---

## 24. Journal

Include an editorial journal covering:

- Fabric selection
- African menswear
- Tailoring
- Style
- Culture
- Behind the scenes
- Craftsmanship
- Fitting
- New collections

Homepage shows a small curated selection.

Then:

**VIEW ALL STORIES →**

The journal should reinforce the brand, not feel like generic SEO content.

---

## 25. Craft / Process

Beyond “From Fabric to Form”, introduce a broader process section.

Potential process:

```text
01 Consultation
02 Fabric & Design
03 Precision Cutting
04 Expert Tailoring
05 Final Fitting
06 Final Look
```

Use photography and concise editorial descriptions.

Communicate:

**care + precision + personalization**

---

## 26. Homepage Conversion Section

Near the lower homepage:

## LET’S CREATE YOUR NEXT LOOK

Position bespoke tailoring as a personal experience.

CTAs:

```text
BOOK A FITTING →
```

```text
CHAT ON WHATSAPP →
```

Use imagery that feels like an actual atelier/studio.

---

## 27. Footer

Include:

- Atelier brand
- Bespoke Menswear
- Lagos, Nigeria
- Est. 2020
- Collections
- Our Craft
- About
- Journal
- Contact
- WhatsApp
- Social links
- Privacy
- Terms
- Cookies

Closing line:

**Tradition Tailored for Today.**

---

## 28. Navigation

Primary:

- Collections
- Our Craft
- About
- Journal
- Contact

Primary action:

**BOOK A FITTING**

Additional:

- Search
- Mobile menu
- WhatsApp

Keep navigation minimal and editorial.

---

## 29. Responsive Strategy

Desktop and mobile must be intentionally designed.

Do not simply shrink desktop.

### Desktop

Can use:

- Large cinematic imagery
- Multi-column editorial composition
- Side process navigation
- Large typography
- Horizontal comparison interaction

### Mobile

Use:

- Centered compositions
- Strong vertical rhythm
- Touch-friendly comparison slider
- Compact process navigation
- Simplified editorial layouts
- Clear WhatsApp CTAs
- Simplified navigation

Preserve the premium feel without forcing desktop compositions into a narrow viewport.

---

## 30. Technical Architecture

Recommended stack:

- Next.js
- TypeScript
- Supabase
- Supabase Storage
- React
- Tailwind CSS
- Next/Image
- CSS animations/transforms
- Pointer Events for interactions

The application should be component-driven and data-driven.

Avoid hardcoding collection-specific UI where the same experience can be represented through data.

---

## 31. Reusable Components

Examples:

```text
<CinematicHero />

<CollectionCraftSection />

<FeaturedCollections />

<ProductGrid />

<ProductCard />

<ProductGallery />

<WhatsAppCTA />

<ClientStories />

<TestimonialUploader />

<ProcessSection />

<JournalPreview />

<FittingCTA />
```

Collection-specific content should come from data.

Native, Suits, and Senator should not have separate implementations when their interaction is fundamentally the same.

---

## 32. Performance

The site is image-heavy and animation-heavy.

Performance is a first-class requirement.

Prioritize:

- Next/Image optimization
- AVIF/WebP where appropriate
- Responsive image sizes
- Lazy loading
- Proper priority loading above the fold
- Minimal client-side JavaScript
- Avoid unnecessary re-renders
- Efficient pointer interactions
- CSS transforms where possible
- Avoid expensive continuous animations
- Lazy loading of non-visible collection media
- Proper Supabase Storage organization

The site should feel fast despite the visual richness.

---

## 33. Future-Proofing

Leave room for:

- Product configurator
- Fabric selector
- Bespoke customization
- Appointment scheduling
- Customer accounts
- Saved pieces across devices
- Personalized recommendations
- AI styling assistant
- Product availability
- Inventory
- Payment integration
- Order tracking
- Advanced customer galleries
- Video testimonials
- Social proof
- WhatsApp automation

These do not need to be built immediately.

The current architecture should avoid making future implementation unnecessarily difficult.

---

## 34. Most Important Design Principle

The site should never feel like:

> “A beautiful website with products attached.”

It should feel like:

> **A digital atelier and showroom that happens to be able to convert visitors into customers.**

The visitor should be able to:

1. Discover the brand
2. Understand the craftsmanship
3. Discover collections
4. Find a specific piece
5. See details and price
6. Become interested
7. Immediately contact Atelier
8. Book a fitting
9. Share the product
10. Eventually become part of the brand story

---

## 35. Customer Journey

Primary journey:

```text
HOMEPAGE
    ↓
Brand Story
    ↓
Craftsmanship
    ↓
Featured Collections
    ↓
Explore Collection
    ↓
Product
    ↓
Price + Details
    ↓
NEGOTIATE ON WHATSAPP
    ↓
Conversation
    ↓
Fitting / Purchase
```

Customer-story loop:

```text
CUSTOMER
    ↓
Purchases / Gets Tailored
    ↓
Wears Atelier
    ↓
Uploads Story
    ↓
Moderation
    ↓
Client Story Published
    ↓
New Visitor Sees Story
    ↓
Discovers Product
    ↓
WhatsApp
```

This creates:

**Brand → Product → Customer → Story → New Customer**

---

## 36. Final Direction

The current Hero and “From Fabric to Form” sections are the visual foundation.

The rest of the website should progressively introduce functionality without losing the editorial experience.

The website should be:

**Editorial enough to build desire.**

**Structured enough to scale.**

**Interactive enough to feel modern.**

**Data-driven enough to support many collections.**

**Direct enough to convert interest into WhatsApp conversations.**

**Open enough for customers to become part of the brand story.**

The ultimate objective is not simply to create an aesthetically impressive fashion website.

The objective is to create a **premium digital atelier that turns visual interest into measurable customer conversations and long-term brand engagement.**
