You are a senior technical SEO engineer, Next.js architect, and ecommerce SEO specialist.

I want you to design and implement a **production-grade, scalable SEO architecture** for the KEDEJ FITS website.

The goal is not simply to add metadata to a few pages. Build the SEO system so that it is **data-driven, scalable, technically correct, and automatically covers every current and future collection and product added through the CMS/Supabase database.**

## 1. Project Context

**Brand:** KEDEJ FITS  
**Business:** Premium bespoke Nigerian menswear  
**Primary market:** Lagos, Nigeria  
**Business model:** Customers browse products and collections and place orders through WhatsApp. There is no traditional cart/checkout.

**Stack:**

- Next.js 16
- TypeScript
- Supabase
- App Router
- Static generation / ISR
- Data accessed through the existing catalogue layer

### Existing data sources

Catalogue:

```text
src/lib/data/catalogue.ts
```

This reads from Supabase tables:

```text
collections
products
product_media
```

Testimonials:

```text
src/lib/data/stories.ts
```

Site settings:

```text
src/lib/data/site-settings.ts
```

Site settings contain things such as:

- Contact information
- WhatsApp
- Social media links
- Business information

### Routes

Public routes:

```text
/
 /collections
 /collections/[slug]
 /collections/[slug]/[product]
 /testimonials
 /bespoke
 /about
 /journal
 /contact
```

Admin:

```text
/admin
```

The admin area must **never be indexed by search engines**.

Public pages are statically generated and revalidated when the admin saves content.

---

# 2. Primary SEO Objective

Build a complete SEO architecture covering:

1. Metadata
2. Canonical URLs
3. Open Graph
4. Twitter/X cards
5. Dynamic OG/share images
6. Sitemap
7. Robots
8. Structured data / JSON-LD
9. Product SEO
10. Collection SEO
11. Image SEO
12. Internal linking
13. Breadcrumbs
14. Core Web Vitals
15. Indexation control
16. 404/redirect handling
17. SEO fields in the admin
18. Automatic SEO for newly created products and collections

The implementation should require **minimal manual SEO work** whenever an admin creates a new product or collection.

---

# 3. SEO Architecture — Think Data First

Do not hard-code SEO information directly into individual page components.

Create a reusable SEO architecture that derives metadata from:

```text
Supabase
↓
catalogue.ts
↓
SEO/data normalization layer
↓
Next.js generateMetadata()
↓
Page metadata
```

The system should have clear reusable utilities/functions such as:

```text
getProductSEO()
getCollectionSEO()
getPageSEO()
getSiteSEO()
buildCanonicalUrl()
buildProductJsonLd()
buildCollectionBreadcrumbs()
buildOrganizationJsonLd()
generateOGImage()
```

Use appropriate naming based on the existing project architecture rather than blindly creating these exact functions.

The SEO implementation must respect the existing codebase patterns.

Do not duplicate catalogue queries unnecessarily.

---

# 4. Establish the Canonical Site Configuration

There must be one authoritative source for the production site URL.

Do not scatter the domain throughout the application.

Create/use a configuration such as:

```text
NEXT_PUBLIC_SITE_URL
```

or the project's existing equivalent.

Use it consistently for:

- Canonical URLs
- Open Graph URLs
- Sitemap
- JSON-LD
- Breadcrumb URLs
- Organization URLs
- Product URLs
- Collection URLs
- OG image URLs

The implementation must work correctly in:

```text
development
staging
production
```

without accidentally generating production canonical URLs for staging content unless explicitly configured.

---

# 5. Metadata Strategy

Every indexable public page must have:

```text
title
description
canonical
robots
openGraph
twitter
```

Use Next.js 16's App Router metadata APIs and `generateMetadata()` where dynamic data is involved.

Do not manually inject `<title>` tags into page JSX.

## Metadata hierarchy

Implement a clear precedence system:

```text
Explicit SEO field from CMS
        ↓
Generated SEO value from page/product data
        ↓
Site-wide fallback
```

For example:

### Product

If an admin provides:

```text
seo_title
seo_description
```

use those.

Otherwise generate them from:

```text
product name
collection
category
brand
location
```

### Collection

Use:

```text
collection SEO fields
↓
generated collection metadata
↓
site defaults
```

### Static pages

Use page-specific metadata.

Do not give every page the same generic title/description.

---

# 6. Title Strategy

Design titles for both search relevance and click-through rate.

Examples:

```text
African Print Senator Set | KEDEJ FITS
```

```text
Bespoke Nigerian Menswear in Lagos | KEDEJ FITS
```

```text
Men's Traditional Wear Collection | KEDEJ FITS
```

Do not blindly append the brand name if doing so causes titles to become excessively long.

Define sensible title length targets and document the strategy.

Avoid keyword stuffing.

---

# 7. Meta Description Strategy

Generate unique descriptions for:

- Homepage
- Collections index
- Every collection
- Every product
- Testimonials
- Bespoke
- About
- Journal
- Contact

Descriptions should be:

- Unique
- Human-readable
- Relevant to the actual page
- Written for CTR
- Naturally include relevant keywords
- Not duplicated across products

Do not generate meaningless descriptions such as:

```text
Buy Product X from KEDEJ FITS. Shop now.
```

Use available product/collection information intelligently.

---

# 8. Product SEO

Every product page:

```text
/collections/[slug]/[product]
```

must automatically receive SEO metadata from the Supabase product record.

Product SEO should consider:

```text
product name
description
collection
category
fabric
style
colour
occasion
location
brand
primary image
price
availability
```

Only use fields that actually exist in the data model.

Do not invent attributes that are not available.

If useful, extend the data model with dedicated SEO fields.

---

# 9. Product Structured Data

Implement valid `Product` JSON-LD.

Where appropriate include:

```text
@type: Product
name
description
image
brand
sku / product identifier where available
offers
aggregateRating
review
```

For `offers`, only output information that is actually known.

Potential fields:

```text
price
priceCurrency
availability
url
itemCondition
```

Do not fabricate:

- Prices
- SKUs
- Availability
- Ratings
- Reviews
- Aggregate ratings

If a product does not have a price or cannot be purchased through a traditional ecommerce checkout, design the Product schema carefully rather than creating invalid or misleading Offer data.

Because KEDEJ FITS uses WhatsApp ordering, make sure the structured data reflects the actual business model.

---

# 10. Reviews and Testimonials Structured Data

Testimonials are stored through:

```text
src/lib/data/stories.ts
```

Only use testimonials that are explicitly approved/published.

Determine where review/testimonial structured data is appropriate.

Do not automatically add review markup to every page simply because testimonials exist.

Avoid generating fake aggregate ratings.

If there is insufficient structured information for valid review markup, omit it.

Ensure structured data reflects content that is actually visible to users on the page.

---

# 11. Organization / LocalBusiness Schema

Create site-wide structured data for KEDEJ FITS.

Use the most appropriate schema type based on the actual business.

Potentially:

```text
Organization
LocalBusiness
ClothingStore
```

Determine the most semantically appropriate implementation.

Use verified information from:

```text
src/lib/data/site-settings.ts
```

Where available include:

```text
name
url
logo
image
description
telephone
address
areaServed
sameAs
contactPoint
```

Do not invent business details.

Because the business is based in Lagos, ensure the location information is represented accurately if the site settings contain the necessary details.

---

# 12. BreadcrumbList Schema

Implement breadcrumbs for hierarchical pages.

Example:

```text
Home
→ Collections
→ Collection
→ Product
```

Generate breadcrumbs dynamically from the actual route/data.

Breadcrumb labels should be human-readable, not raw slugs.

Use the same canonical URLs as the page metadata.

Render visible breadcrumbs where appropriate and generate matching JSON-LD.

Do not create breadcrumb schema that doesn't correspond to the visible navigation/context.

---

# 13. Collection SEO

Every:

```text
/collections/[slug]
```

must automatically receive:

- Unique title
- Unique description
- Canonical
- OG metadata
- Twitter metadata
- Collection structured data where appropriate
- Breadcrumbs
- Internal links to products

The collection SEO should be generated from the actual collection data.

New collections added through Supabase should automatically become discoverable without requiring code changes.

---

# 14. Dynamic Open Graph Images

Implement dynamic share images for:

### Homepage

Brand-focused OG image.

### Collection pages

Use:

```text
collection name
collection imagery
KEDEJ FITS branding
```

### Product pages

Use:

```text
product image
product name
KEDEJ FITS branding
```

### Static pages

Create appropriate branded OG images.

Use Next.js-compatible dynamic image generation where appropriate, such as `ImageResponse`.

The implementation should:

- Use the correct canonical page URL
- Produce appropriate dimensions
- Have strong typography
- Work reliably when crawled
- Avoid requiring manual image creation for every product
- Use fallback imagery if a product has no suitable image

Do not make OG generation unnecessarily expensive.

---

# 15. Twitter/X Cards

Implement appropriate Twitter/X metadata.

For product and collection pages use large image cards where appropriate.

Ensure:

```text
title
description
image
```

match the Open Graph strategy.

Do not create duplicate or conflicting metadata definitions.

---

# 16. Sitemap

Implement a dynamic:

```text
/sitemap.xml
```

generated from the database.

It must automatically include:

### Static pages

```text
/
/collections
/testimonials
/bespoke
/about
/journal
/contact
```

### Collections

Every published/indexable collection.

### Products

Every published/indexable product.

Do not include:

```text
/admin
draft content
deleted content
private content
404 URLs
non-indexable pages
```

Use appropriate:

```text
lastModified
```

values from the database where available.

Do not claim that a page was recently modified if it was not.

The sitemap must remain scalable as the catalogue grows.

---

# 17. Robots.txt

Implement:

```text
/robots.txt
```

Allow search engine crawlers to access public content.

Explicitly disallow:

```text
/admin
```

and any other private/internal routes.

Reference the sitemap correctly.

Make sure the implementation does not accidentally block:

- Product pages
- Collection pages
- Images
- Public assets required for rendering/indexing

---

# 18. Indexation Controls

Define a clear indexability policy.

Index:

```text
public published pages
published collections
published products
```

Do not index:

```text
/admin
draft products
draft collections
private content
internal utility pages
```

For pages that should not be indexed, use appropriate:

```text
robots: { index: false, follow: false }
```

where necessary.

Do not rely solely on `robots.txt` to control indexation of private URLs.

---

# 19. Canonical URL Strategy

Every indexable page needs exactly one canonical URL.

Canonical URLs should be generated centrally.

Examples:

```text
https://kedejf﻿its.com/
https://kedejfits.com/collections
https://kedejfits.com/collections/agbada
https://kedejfits.com/collections/agbada/product-slug
```

Do not allow:

```text
trailing-slash variants
query parameters
duplicate route variants
alternate URL forms
```

to create SEO duplication.

Query parameters should not change canonical URLs unless there is a deliberate SEO reason.

---

# 20. 404 and Deleted Content

Design SEO behaviour for:

- Invalid product slug
- Invalid collection slug
- Deleted products
- Unpublished products
- Deleted collections

Do not generate metadata or sitemap entries for nonexistent content.

Return proper HTTP 404 responses.

If the project has a legitimate redirect mechanism, document when a deleted/renamed URL should receive a 301 redirect instead.

Do not redirect every missing URL to the homepage.

---

# 21. Slug Strategy

Review the existing slug implementation.

Ensure:

- Product URLs are stable
- Collection URLs are stable
- Slugs are unique
- Slugs are SEO-friendly
- Changing a slug does not silently break existing indexed URLs

If slug editing is supported in the admin, consider a redirect/history mechanism.

Do not automatically change existing URLs simply because a product name changes.

---

# 22. Internal Linking

SEO should not rely solely on sitemap discovery.

Build a strong internal linking structure:

```text
Homepage
↓
Collections
↓
Collection
↓
Products
```

Products should link to:

- Their collection
- Related products where appropriate
- Bespoke page
- Relevant journal content if available

Collections should link to:

- Their products
- Relevant related collections
- Relevant editorial/journal content

Static pages should link naturally into commercial pages.

Avoid artificial keyword-heavy internal links.

---

# 23. Image SEO

Products are highly visual, so image SEO is important.

Every meaningful product image should have descriptive `alt` text.

Do NOT use:

```text
image1.jpg
product-image
IMG_1234
```

as alt text.

Generate meaningful alt text from available product data.

Example:

```text
Traditional Nigerian senator outfit in navy blue worn by a male model
```

However:

- Do not keyword stuff
- Do not describe decorative images as if they are content
- Decorative images should use empty alt text where appropriate

Create a reusable image-alt generation strategy.

---

# 24. Next.js Image Optimization

Audit all major images and use Next.js image optimization appropriately.

Review:

```text
next/image
sizes
width
height
priority
loading
quality
formats
responsive images
```

Ensure:

- LCP images are prioritized correctly
- Below-the-fold images are lazy-loaded
- Images do not cause layout shift
- Responsive image sizes are appropriate
- Product galleries do not unnecessarily download every image immediately

Do not use `priority` on every image.

---

# 25. Core Web Vitals

Treat technical performance as part of SEO.

Audit and optimize:

### LCP

Especially:

- Homepage hero
- Product primary image
- Collection hero

### CLS

Prevent layout shifts by reserving image dimensions and avoiding late-loading layout changes.

### INP

Reduce:

- Excessive JavaScript
- Expensive client components
- Large hydration costs
- Unnecessary event handlers

Prefer Server Components where possible.

Do not turn entire pages into Client Components unnecessarily.

---

# 26. Server vs Client Architecture

Review the current implementation and keep SEO-critical content server-rendered.

Prefer:

```text
Server Components
generateMetadata()
generateStaticParams()
```

where appropriate.

Avoid requiring JavaScript for:

- Product names
- Product descriptions
- Collection content
- Important navigation
- Breadcrumbs
- SEO-critical content

SEO-critical information should be available in the initial HTML response.

---

# 27. Static Generation / ISR

The current site uses static generation and revalidation when admins save content.

Make SEO work correctly with this architecture.

When an admin updates:

```text
product
collection
testimonial
site settings
```

ensure relevant pages and metadata are revalidated.

Consider invalidating:

```text
product page
collection page
collections index
homepage where relevant
sitemap
```

when relevant data changes.

Avoid rebuilding the entire site unnecessarily.

---

# 28. SEO Data Model

Review the current Supabase schema and recommend the minimum additional SEO fields needed.

Do not add fields just because they are theoretically possible.

A sensible model may include:

### Products

```text
seo_title
seo_description
seo_keywords       // only if there is a legitimate application need; do not rely on meta keywords
og_image           // optional
canonical_url      // optional; only if custom canonicalization is genuinely required
noindex            // boolean
```

### Collections

```text
seo_title
seo_description
og_image
noindex
```

### Pages

If static pages are CMS-driven, consider:

```text
seo_title
seo_description
og_image
noindex
```

Also consider whether:

```text
focus_keyword
```

is actually useful. Do not add deprecated SEO fields simply because they are common in WordPress SEO plugins.

The implementation should favour **useful editorial controls over SEO clutter**.

---

# 29. Admin SEO UX

If SEO fields are exposed in the admin, design a clean SEO section.

For each editable entity show:

```text
SEO Title
Meta Description
Social/OG Image
Indexing
```

Show:

- Character guidance
- Live preview where useful
- Fallback explanation
- Whether the value is custom or automatically generated

Example:

```text
SEO Title
[________________________________]

Recommended: approximately 50–60 characters
Current: 48 characters
✓ Using custom SEO title
```

For description:

```text
Meta Description
[________________________________]

Recommended: approximately 140–160 characters
Current: 152 characters
```

Do not present outdated SEO myths as hard requirements.

---

# 30. SEO Preview

Where practical, add an admin preview that approximates:

### Google search result

```text
KEDEJ FITS — Bespoke Nigerian Menswear
kedejfits.com/...
Premium bespoke Nigerian menswear...
```

### Social preview

Show how the title, description and OG image will appear when shared.

This is optional if it significantly increases implementation complexity, but recommend whether it is worth implementing.

---

# 31. Structured Data Validation

All JSON-LD must:

- Be valid JSON
- Use correct schema.org vocabulary
- Avoid fabricated data
- Match visible page content
- Avoid duplicate/conflicting entities
- Be generated server-side where appropriate

Create reusable structured-data builders instead of duplicating JSON objects throughout pages.

---

# 32. SEO for the Journal

The current route is:

```text
/journal
```

If journal articles/posts are or will become dynamic, design the SEO architecture so future article routes can support:

```text
Article
BlogPosting
BreadcrumbList
author
datePublished
dateModified
image
headline
description
```

Do not implement article schema if there are currently no article entities to support it.

Make the architecture extensible.

---

# 33. Social Profiles

Use social links from:

```text
src/lib/data/site-settings.ts
```

for:

```text
sameAs
```

where appropriate.

Do not hard-code social URLs if they already exist in site settings.

---

# 34. Local SEO

Because KEDEJ FITS is a Lagos-based Nigerian menswear business, build appropriate local SEO signals.

Consider:

- Lagos location
- Nigerian market
- Bespoke menswear
- Traditional Nigerian menswear
- Tailoring
- Bespoke fashion
- WhatsApp ordering
- Contact information
- Business/service area

Do not keyword stuff location names into every page.

Use local signals naturally where relevant.

---

# 35. Accessibility and SEO

Audit semantic HTML because accessibility and SEO overlap.

Ensure:

```text
<h1>
<h2>
<nav>
<main>
<header>
<footer>
<section>
```

are used appropriately.

Each page should have:

- One clear primary H1
- Logical heading hierarchy
- Descriptive links
- Accessible images
- Keyboard-accessible navigation

Do not add headings purely for SEO.

---

# 36. SEO Audit of Existing Codebase

Before implementing anything, inspect the existing project.

Review:

```text
app/
src/
src/lib/data/catalogue.ts
src/lib/data/stories.ts
src/lib/data/site-settings.ts
Supabase schema
existing layout files
existing page components
existing image components
existing admin save/revalidation logic
```

Identify:

- Existing metadata
- Existing SEO fields
- Existing canonical logic
- Existing sitemap/robots
- Existing structured data
- Existing image handling
- Existing caching/revalidation
- Existing route behaviour

Do not duplicate existing functionality.

Work with the current architecture rather than introducing unnecessary abstractions.

---

# 37. Deliverables

I want you to produce a complete implementation plan and then implement it.

The implementation should include, where appropriate:

```text
metadata architecture
generateMetadata()
canonical URL utilities
JSON-LD utilities
Organization/LocalBusiness schema
Product schema
Breadcrumb schema
Review/testimonial schema
dynamic OG images
sitemap.xml
robots.txt
image alt strategy
Core Web Vitals improvements
indexation controls
404 handling
SEO database fields
admin SEO controls
ISR/revalidation integration
internal linking improvements
```

---

# 38. Important Constraints

Do NOT:

- Hard-code metadata for every individual product
- Create duplicate SEO logic in every page
- Add fake reviews
- Add fake ratings
- Invent prices
- Invent availability
- Invent business information
- Use deprecated meta keywords as an SEO strategy
- Keyword stuff
- Make every page `noindex`
- Put the entire application behind Client Components
- Generate unnecessarily large OG images
- Load all product images eagerly
- Add structured data that does not correspond to visible content
- Add unnecessary database fields
- Break the existing catalogue architecture

The solution must be maintainable by another developer.

---

# 39. Output Format

Before changing code, give me:

### A. Current architecture assessment

Explain what you found and any existing SEO functionality.

### B. SEO architecture

Show the recommended architecture and data flow.

### C. Route-by-route SEO strategy

Create a table:

| Route | Index? | Title strategy | Description | Schema | Canonical | OG  |
| ----- | ------ | -------------- | ----------- | ------ | --------- | --- |

Cover every current route.

### D. Database changes

Show exactly which Supabase fields/tables need to change and why.

### E. File changes

Show which files you would:

- Create
- Modify
- Remove

### F. Implementation

Then implement the changes.

### G. Validation checklist

After implementation, verify:

- Metadata
- Canonicals
- OG tags
- Twitter cards
- JSON-LD
- Sitemap
- Robots
- Product pages
- Collection pages
- Image alt text
- 404s
- Admin noindex
- ISR/revalidation
- Core Web Vitals considerations

### H. Scalability test

Explain what happens automatically when an admin creates:

1. A new collection
2. A new product
3. A new product image
4. A new testimonial
5. An updated product
6. A renamed product
7. A deleted product

The final system should make **SEO a property of the catalogue architecture**, not a manual task performed every time a new product is added.
