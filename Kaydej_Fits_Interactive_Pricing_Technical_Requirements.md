# Kaydej Fits — Interactive Pricing & Guided Product Discovery

**Technical Product Requirements Document (PRD + Implementation Specification)**  
**Version:** 1.0  
**Date:** 16 November 2026  
**Audience:** Claude / engineering and product design agents  
**Reference website:** https://kedej-fits.vercel.app/  
**Status:** Proposed specification; requires owner approval for tier entitlements and operational policies.

## 1. Executive summary

Build a premium, responsive **Explore Pricing** experience for Kaydej Fits. It must **not** calculate one universal final garment price. Instead, it guides customers through category → garment type → service type → craftsmanship tier and displays **real catalogue products matching those selections**, each with its **own actual selling price**.

Bronze, Silver, and Gold cards should resemble familiar premium subscription pricing plans: distinct positioning, a **“From ₦…”** price for the currently selected garment type/service, a clear feature comparison, and a selectable tier. The product results below are filtered by the selected tier; the customer can also choose to see all tiers.

**Key commercial principle:** The pricing tier communicates a defined craftsmanship/service standard; the actual product price may exceed the tier starting price due to disclosed product-specific fabric, construction, embroidery, and other approved attributes. Tier must not be inferred from price alone.

**Scope warning:** The supplied rate card gives price figures but **does not confirm what Bronze/Silver/Gold include**. All suggested tier benefits in this document are *provisional copy* requiring owner sign-off. The interactive demonstration contained **illustrative products and prices** that must not be inserted as real catalogue data.

## 2. Business goals and user problem

### Goals
- Retain the existing e-commerce catalogue, its product detail pages, and individual product prices.
- Make the owner’s garment-specific Bronze/Silver/Gold rate card intelligible and easy to explore.
- Let customers find relevant designs within their desired category, service, and craftsmanship level.
- Give customers confidence that a selected garment provides value for money, while maintaining sustainable profit margins.
- Avoid contradictions between a tier’s advertised starting price and individual product prices.
- Preserve the brand’s premium bespoke identity; integrate the existing enquiry/WhatsApp workflow unless a checkout capability is verified.
- Provide a scalable architecture for new categories, garments, tiers, product variants, and future e-commerce checkout.

### Non-goals for initial implementation
- Do **not** replace every catalogue price with a single fixed tier price.
- Do **not** promise that every design exists in all three tiers.
- Do **not** generate fabricated discounts, savings, reviews, scarcity, stock, turnaround times, or tier entitlements.
- Do **not** create a new order/payment system without examining the current application.
- Do **not** assume no negotiation is a final owner requirement; pricing transparency is essential, but final negotiation policy remains to be approved.

## 3. Confirmed rate-card data

Prices in Nigerian naira (₦). The following values were transcribed from the provided rate card in the conversation; confirm with the owner before production publication.

| Garment / service | Bronze | Silver | Gold |
|---|---:|---:|---:|
| Custom-made suit, complete | ₦120,000 | ₦180,000 | ₦210,000 |
| Two-piece kaftan, complete | ₦60,000 | ₦90,000 | ₦125,000 |
| Three-piece kaftan, complete | ₦110,000 | ₦195,000 | ₦300,000 |
| Two-piece kaftan, sewing only | ₦30,000 | ₦45,000 | ₦55,000 |
| Three-piece kaftan, sewing only | ₦55,000 | ₦115,000 | ₦175,000 |
| Pants | ₦30,000 | ₦45,000 | ₦50,000 |
| Waistcoat | ₦25,000 | ₦40,000 | ₦45,000 |

**Shirts are a special case:** Akube ₦13,000; China New ₦15,000; Turkey ₦35,000. These are separate named shirt offerings, not confirmed interchangeable Bronze/Silver/Gold variants. Do not automatically map them to the three tiers without owner approval.

**Agbada and Senator:** These categories may exist in the catalogue, but the shared rate card has not supplied verified tier prices for them. Show them in navigation only if the website has those categories; present a graceful “Pricing available on enquiry”/browse-catalogue state rather than inventing values.

**Important:** These numbers are *rate-card base rates*, not automatically verified actual lowest prices among published catalogue products. The public-facing “From” label is only valid when the corresponding purchasable or orderable offer really exists at that amount. See §8.

## 4. Information architecture and complete user journey

### Primary journey

```text
Explore Pricing page
  |
  v
[01] Select garment category (horizontal scrollable tabs)
  Kaftans | Suits | Shirts | Pants | Waistcoats | Senator | Agbada | ...
  |
  v
[01b] Select garment type (contextual grid or chips)
  e.g. Kaftans -> Two-piece / Three-piece
  |
  v
[02] Select service type (two cards, only when supported)
  Complete Outfit [fabric + tailoring]
  Sewing Only [customer provides fabric]
  |
  v
[03] Compare and select Bronze / Silver / Gold
  Each card: tier name + positioning + From price + actual approved benefits
  |
  v
[04] Curated matching catalogue products
  Selected tier by default; optional "All tiers" toggle
  Each card: real image, name, tier, key differentiator, actual product price, View Fit
  |
  v
Product detail page (existing route)
  Product-specific price, tier, service, variants, approved extras, enquiry CTA
```

### Distinguish the two kinds of selection
- **Garment type**: what is made (e.g., two-piece kaftan versus three-piece kaftan).
- **Product design**: a specific catalogue listing (e.g., an actual named kaftan with images and a distinct price).
- **Service**: complete outfit versus sewing only, where applicable.
- **Tier**: defined workmanship/service standard (Bronze, Silver, Gold).

The pricing page should first select **garment type**, not force customers to choose one specific product design before seeing the tiers. The actual designs appear **after** tier selection as matching product cards.

## 5. Visual layout and UI specification

### Brand direction
- Dark luxury editorial aesthetic, warm gold accents, restrained typography, generous spacing.
- Maintain consistency with the actual website’s current fonts, spacing, navigation, and design tokens; inspect the codebase before implementing.
- Use semantic HTML, accessible focus rings, visible selected states, adequate contrast, and keyboard navigation.

### Desktop wireframe

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ KAYDEJ FITS                       Collections   Explore Pricing   Contact │
├────────────────────────────────────────────────────────────────────────────┤
│                     THE BESPOKE COLLECTION                              │
│                          Crafted for You.                                │
│       Explore our tailoring experiences and discover your perfect fit.    │
├────────────────────────────────────────────────────────────────────────────┤
│ 01 / YOUR GARMENT                                                         │
│ [Kaftans*] [Suits] [Shirts] [Pants] [Waistcoats] [Senator] [Agbada]      │
│                                                                            │
│  Garment type:  [Two-piece*] [Three-piece]                                │
├────────────────────────────────────────────────────────────────────────────┤
│ 02 / SERVICE TYPE                                                         │
│ ┌─────────────────────────────┐ ┌──────────────────────────────────────┐   │
│ │ ✓ Complete Outfit          │ │   Sewing Only                        │   │
│ │   Fabric + tailoring       │ │   You supply fabric                  │   │
│ └─────────────────────────────┘ └──────────────────────────────────────┘   │
├────────────────────────────────────────────────────────────────────────────┤
│ 03 / FIND YOUR TIER                                                        │
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐            │
│ │ BRONZE           │ │ SILVER  ✓        │ │ GOLD             │            │
│ │ The Essentials   │ │ The Refined Fit  │ │ The Signature    │            │
│ │ From ₦60,000     │ │ From ₦90,000     │ │ From ₦125,000    │            │
│ │ ✓ [benefit]      │ │ ✓ [benefit]      │ │ ✓ [benefit]      │            │
│ │ ✓ [benefit]      │ │ ✓ [benefit]      │ │ ✓ [benefit]      │            │
│ │ [Explore Bronze] │ │ [Selected]       │ │ [Explore Gold]   │            │
│ └──────────────────┘ └──────────────────┘ └──────────────────┘            │
│ [Expand full feature comparison]                                           │
├────────────────────────────────────────────────────────────────────────────┤
│ 04 / CURATED FOR YOU                                                       │
│ Discover Silver Fits                 [Selected tier*] [All tiers]          │
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐            │
│ │ [REAL IMAGE]     │ │ [REAL IMAGE]     │ │ [REAL IMAGE]     │            │
│ │ Actual product   │ │ Actual product   │ │ Actual product   │            │
│ │ Silver           │ │ Silver           │ │ Silver           │            │
│ │ ₦actual price    │ │ ₦actual price    │ │ ₦actual price    │            │
│ │ [View Fit]       │ │ [View Fit]       │ │ [View Fit]       │            │
│ └──────────────────┘ └──────────────────┘ └──────────────────┘            │
└────────────────────────────────────────────────────────────────────────────┘
```

### Mobile layout
- Category tabs scroll horizontally without wrapping into unreadable rows; selected category is obvious.
- Garment type controls can be two-column tiles or horizontally scrollable chips.
- Service cards: two columns if readable, otherwise stack.
- Pricing tier cards: prefer horizontally scrollable snap cards with a visible adjacent-card hint **or** vertically stacked cards; avoid squeezing long feature lists into three tiny mobile columns.
- Results: one or two product cards per row depending on available width and content readability.
- Preserve full product names, accessible touch targets, and legible prices.
- A sticky summary/filter bar is optional, not a fabricated final-price calculator.

## 6. Interactive behavior and state transitions

### State model

```ts
type Tier = 'bronze' | 'silver' | 'gold';
type ServiceType = 'complete' | 'sewing_only';
type TierView = 'selected' | 'all';

type PricingSelection = {
  categoryId: string;
  garmentTypeId: string | null;
  serviceType: ServiceType;
  tier: Tier | null;
  tierView: TierView;
};
```

### Initial state
- Category: Kaftans if this is an approved default; otherwise choose the first enabled category.
- Garment type: Two-piece kaftan if available.
- Service: Complete Outfit.
- Tier: Silver **may** be initially selected as a proposed design decision; do not label it “Most Popular” without evidence.
- Results view: selected tier.
- Prefer syncing valid selections to URL query parameters so links can be shared and browser back/forward works.

### Transitions

| Event | Required behavior |
|---|---|
| Change category | Select first valid garment type, reset service to complete unless explicitly supported, choose valid tier, reset view to selected; refresh rates and results. |
| Change garment type | Re-evaluate service availability, tier rates, and results; avoid stale selection. |
| Change service | Update **all three** starting-price labels and result query; reset invalid tier if necessary. |
| Select tier card | Highlight exactly one tier; show matching products for that tier; set view to selected. |
| Choose “All tiers” | Show all matching products across tiers for current category/type/service; label each product with its tier. |
| Return to “Selected tier” | Filter back to current tier. |
| Click product “View Fit” | Navigate to the existing product detail route using its real slug/ID; do not send a mock action. |
| No rate available | Show non-deceptive empty state and catalogue/enquiry fallback; no fake price. |
| No matching products | Show empty state and options to change tier, service, or category; do not fabricate products. |

### Live update example (illustrative)

```text
Kaftans → Two-piece → Complete Outfit
  Bronze From ₦60,000 | Silver From ₦90,000 | Gold From ₦125,000
  Select Silver → only eligible Silver two-piece complete-outfit products

Switch to Sewing Only
  Bronze From ₦30,000 | Silver From ₦45,000 | Gold From ₦55,000
  Select Gold → only eligible Gold two-piece sewing-only products

Switch to Three-piece while Sewing Only is supported
  Bronze From ₦55,000 | Silver From ₦115,000 | Gold From ₦175,000
  Select Gold → eligible Gold three-piece sewing-only products
```

The numbers above come from the rate card. They are not automatically the final price of any individual product.

## 7. Tier cards and actual proposed customer-facing copy

**Critical:** The following benefits are **proposals, not confirmed facts**. They should be stored in CMS/admin data and shown publicly only after the owner approves the corresponding service entitlements.

### Complete Outfit — proposed copy

| Attribute | Bronze | Silver | Gold |
|---|---|---|---|
| Title | The Essentials | The Refined Fit | The Signature |
| Description | Well-crafted essentials for a polished everyday look. | Elevated tailoring for those who appreciate refined details. | Our most personalised expression of craftsmanship. |
| Fabric | Standard fabric selection | Premium fabric options | Luxury/specialty fabric options |
| Construction | Professional tailoring | Refined tailoring and construction | Signature craftsmanship and intricate construction |
| Finish | Clean classic finishing | Enhanced finishing and detailing | Intricate finishing and design details |
| Style options | Essential customisation choices | Expanded customisation choices | Extensive personalisation |
| Fittings | Proposed: 1 | Proposed: up to 2 | Proposed: up to 3 |
| Packaging | Standard presentation | Elevated presentation | Signature presentation |
| CTA | Explore Bronze Fits | Explore Silver Fits | Explore Gold Fits |

Do not promise rush delivery, free lifetime alterations, free caps, or other operational benefits without explicit approval. Do not imply Bronze is poor quality.

### Sewing Only — different proposed copy

| Attribute | Bronze | Silver | Gold |
|---|---|---|---|
| Title | Essential Tailoring | Refined Tailoring | Signature Tailoring |
| Fabric | Supplied by customer | Supplied by customer | Supplied by customer |
| Construction | Standard construction | Enhanced construction | Complex/signature construction |
| Finishing | Clean professional finish | Refined detailing | Intricate detailing |
| Fittings | Owner to confirm | Owner to confirm | Owner to confirm |
| Personalisation | Basic | Expanded | Extensive |

**Do not list premium fabric as an included tier benefit for sewing-only**: the customer brings fabric. Display a clear fabric-suitability and yardage guidance link once confirmed.

### Tier card behavior
- Entire card or explicit CTA must be keyboard-accessible and selectable.
- Selected tier gets gold border/check and accessible `aria-pressed`/radio semantics.
- All three cards remain comparable, with their actual rate for the chosen garment/service.
- Do not add unsupported “Most Popular”, “Best Value”, fabricated discounts, or false urgency.
- Show a clear optional comparison table/accordion for all approved attributes.
- If the garment does not have tiered pricing (e.g., shirts pending owner classification), switch to a suitable product-list presentation rather than manufacturing tier prices.

## 8. Starting-price integrity and catalogue consistency

This is the **most important pricing rule**.

### Definitions
- `baseRate`: owner-approved garment/service/tier rate-card amount.
- `productPrice`: actual displayed price of a specific purchasable/orderable catalogue product/variant.
- `additionalPrice`: approved named additions (embroidery, specialty fabric, etc.) that explain price differences.
- `displayFromPrice`: customer-facing minimum that can genuinely be obtained for that selection, according to the approved commercial policy.

### Invariants
1. A published “From ₦X” must correspond to at least one currently available/ordereable offering at ₦X **or** be clearly identified as a separately orderable bespoke base package at that amount.
2. Products tagged to a tier must actually meet its approved attributes; **never infer tier solely from price**.
3. A product with a higher price must have legitimate documented price drivers or its own approved independent price, rather than an unexplained surcharge.
4. Avoid contradictory product detail labels: e.g. “Gold from ₦125k” beside an unexplained “Gold starting at ₦165k” on a matching product.
5. If no offering can be ordered at the rate-card minimum, either (a) publish an actual orderable base package at that rate, (b) adjust the approved starting price, or (c) label it “Base tailoring rate” rather than “From” and explain exclusions.
6. Products may be above the starting price, but must never silently fall below the approved minimum unless a documented exception, discount, or different service model permits it.
7. Never automatically overwrite existing catalogue product prices from the rate card.

### Example (illustrative, not live products)

```text
Two-piece kaftan, Complete Outfit, Gold
Tier card: From ₦125,000 (provided an actual Gold base offering exists)
Matching catalogue results:
  Product A — ₦125,000 (base Gold offering)
  Product B — ₦145,000 (approved intricate embroidery / specialty fabric)
  Product C — ₦165,000 (approved additional construction/details)
```

**Do not seed these illustrative products or amounts into production.**

### Pricing source-of-truth policy
Prefer a centralized, validated pricing model: rate-card base rates and catalogue-specific price fields are related but distinct. If the existing CMS already manages product pricing, extend it rather than create a competing hardcoded array. Resolve conflicts through admin validation, not client-side price guessing.

## 9. Data model and content management

Adapt naming and storage to the existing project stack; inspect repository before implementation.

```ts
type MoneyNGN = number; // integer naira, or minor units if existing app standard

type Category = {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
  enabled: boolean;
};

type GarmentType = {
  id: string;
  categoryId: string;
  slug: string;
  label: string;
  availableServices: ServiceType[];
  sortOrder: number;
};

type PricingTier = {
  id: Tier;
  label: string;
  tagline: string;
  description: string;
  approvedBenefits: Array<{ label: string; value: string; serviceType?: ServiceType }>;
  published: boolean;
};

type RateCardEntry = {
  garmentTypeId: string;
  serviceType: ServiceType;
  tier: Tier;
  baseRateNGN: MoneyNGN;
  published: boolean;
  effectiveFrom?: string;
};

type Product = {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  garmentTypeId: string;
  serviceType: ServiceType;
  eligibleTiers: Tier[];
  priceNGN: MoneyNGN; // or variant-specific pricing if required
  images: string[];
  summary?: string;
  priceDrivers?: Array<{ label: string; amountNGN?: MoneyNGN }>;
  orderable: boolean;
  published: boolean;
};
```

**Model caveat:** A single design may support multiple tiers, service types, and prices. If this is true in the real catalogue, use `ProductVariant` / `Offering` records keyed by `(productId, garmentTypeId, serviceType, tier, optionIds)` rather than duplicating product records or assuming one `priceNGN` per design. The product card must display the price for the **matching variant**, and the product detail page must open with that selection retained.

### Suggested variant model

```ts
type ProductOffering = {
  id: string;
  productId: string;
  garmentTypeId: string;
  serviceType: ServiceType;
  tier: Tier;
  priceNGN: MoneyNGN;
  orderable: boolean;
  approvedPriceDrivers?: string[];
};
```

### CMS/admin capabilities
- Manage category and garment type hierarchy.
- Publish or unpublish tier benefits per service type.
- Manage rate-card base prices with effective dates.
- Assign real catalogue products or offerings to garment types, tiers, and services.
- Configure product-specific price and price-driver labels.
- Configure which services are allowed per garment type.
- Preview pricing page and validate the availability of true “From” offers before publishing.
- Keep historical price/order snapshots where appropriate; avoid changing past order prices when rate card updates.

## 10. Filtering, query and sorting

### Product filtering predicate

```ts
const eligible = offerings.filter(o =>
  o.orderable &&
  o.garmentTypeId === selection.garmentTypeId &&
  o.serviceType === selection.serviceType &&
  (selection.tierView === 'all' || o.tier === selection.tier)
);
```

Also ensure the parent product is published and matches the category, and de-duplicate product cards where multiple matching offerings belong to the same design. If multiple offerings of one product match “All tiers”, show either one card per offering (clearly labelled) or one product card with an explicit “From” and available tier badges; choose one consistent policy.

### Sorting
- Default: existing catalogue/editorial sort order or featured priority, **not** arbitrary cheapest-first unless the product team approves.
- Optional sort controls: price low-to-high, high-to-low, newest; add only if real product volume warrants them.
- Avoid claiming “recommended” based on nonexistent purchase data.

### URL state (example)

`/pricing?category=kaftans&type=two-piece&service=complete&tier=silver&view=selected`

Parse and validate URL parameters, fall back to supported options, and update history without breaking navigation.

## 11. Product results section

### Header
- Eyebrow: `04 — CURATED FOR YOU`
- Selected tier: `Discover Silver Fits`
- All tiers: `Explore All Designs`
- Supporting text: `N matching designs` (actual result count)
- Segmented toggle: `Selected tier` / `All tiers`

### Product card required content
- Actual catalogue image, with correct alt text and aspect ratio.
- Actual product name and short distinguishing detail.
- Approved tier label.
- Actual price for the matching offering/variant, formatted in NGN.
- Optional price driver (e.g., embroidery) only if documented.
- CTA: `View Fit` → actual product detail page, preserving selection if applicable.

### Empty/loading/error states
- No products: `No matching designs yet` + `Explore all tiers` / `Change garment` / `Enquire about a custom fit` (only if enquiry route exists).
- Category without tier rates: `Pricing available on enquiry` + catalogue fallback.
- Loading: skeleton product cards; prevent jarring layout shift.
- Error: concise retry and safe navigation back to catalogue.
- Disabled service: explicit `Not available for this garment` and no stale results.

## 12. Product detail page integration

The pricing page must lead into **existing real product detail routes**; do not create a second independent product system.

On product detail pages:
- Show real design image gallery, description, garment type, service, available tier(s), and actual product/variant price.
- If the product supports multiple tiers, display a tier selector with the corresponding real offering prices; if it only supports one tier, show that tier as a label, not a fake selector.
- If complete outfit and sewing-only are both genuinely supported for the design, allow switching and reprice from actual offerings.
- Show only approved customisation choices and price adjustments.
- Enquiry CTA should pass product ID/name, selected offering, garment type, service, tier, actual displayed price, and selected options to the existing WhatsApp or enquiry flow.
- Never imply a final price is locked if the workflow requires a bespoke quotation; explain clearly what is confirmed and what requires approval.
- Preserve the selection from the pricing page in URL parameters or route state where practical.

## 13. Analytics and conversion instrumentation

Track meaningful events without storing personal measurements or sensitive information in analytics:

```text
pricing_page_view
pricing_category_selected
pricing_garment_type_selected
pricing_service_selected
pricing_tier_selected
pricing_all_tiers_toggled
pricing_product_impression
pricing_product_clicked
product_enquiry_started
product_enquiry_submitted (only when genuinely confirmed)
```

Suggested dimensions: category, garment type, service, tier, product/variant ID, displayed price, result count, device class. Measure click-through, enquiry rate, qualified order rate, average order value, and actual contribution margin **using business data**. Do not assert that Silver is most popular or most profitable before measuring.

## 14. Accessibility, performance and SEO

- Use real buttons/links and semantic headings; tier cards expose selected state to assistive technology.
- Support keyboard selection, visible focus, screen-reader announcements when results update, and reduced motion preferences.
- Mobile-first responsive design; avoid three unreadably narrow feature columns on phones.
- Product images use existing image optimization and lazy loading; reserve dimensions to avoid CLS.
- Prefer server-rendered initial category/price content where compatible with the existing framework, with client-side interactive filtering thereafter.
- Ensure canonical `/pricing` is indexable if desired; query variants generally should not create duplicate SEO pages.
- Reuse existing site components and content pipeline; no gratuitous dependency additions.

## 15. Validation and business rules

### Admin validation
- Every published rate is a positive integer amount in NGN.
- Every published offering has a valid product, garment type, service, tier, and price.
- Each offering tier must be genuinely approved for the product.
- Rate-card price integrity is checked against actual orderable base offers.
- Do not publish empty/placeholder tier benefits as if confirmed.
- Do not display unavailable service/tier combinations as purchasable.

### Example rule

```ts
function validateFromPrice(rate: RateCardEntry, offers: ProductOffering[]) {
  const matching = offers.filter(o =>
    o.garmentTypeId === rate.garmentTypeId &&
    o.serviceType === rate.serviceType &&
    o.tier === rate.tier &&
    o.orderable
  );
  return matching.some(o => o.priceNGN === rate.baseRateNGN);
}
```

This is a **simplified** validation example: a separately orderable bespoke base package may also substantiate a “From” rate, even if no catalogue product has exactly that price. Implement the approved policy rather than treating this function as universal truth.

## 16. Acceptance criteria / QA scenarios

1. With Kaftans → Two-piece → Complete Outfit, cards show Bronze ₦60,000 / Silver ₦90,000 / Gold ₦125,000, subject to owner-approved publication policy.
2. Switching that garment to Sewing Only changes all cards to ₦30,000 / ₦45,000 / ₦55,000 and refreshes results.
3. Switching to Three-piece → Sewing Only changes rates to ₦55,000 / ₦115,000 / ₦175,000 and refreshes results.
4. Selecting Gold filters results to Gold offerings for the current garment type and service; selecting All tiers shows eligible offerings across tiers.
5. Product cards display **actual stored prices**, which can be higher than the rate-card minimum, not the rate-card price copied blindly.
6. A product tagged Silver does not appear under Gold unless it has a separate valid Gold offering.
7. A category without confirmed rate-card tiers (e.g., Agbada or Senator) shows a safe fallback without invented rates.
8. Shirts do not automatically become Bronze/Silver/Gold without a confirmed mapping.
9. Clicking a product opens its real detail page, preserving the selected offering where possible.
10. Invalid URL parameters and unsupported service/tier combinations recover to valid states.
11. Mobile tier comparison remains readable and keyboard/screen-reader accessible.
12. No example products, invented prices, or provisional tier entitlements are shipped as real content.
13. A “From” claim cannot publish unless supported by an actual orderable base offer or clearly defined approved alternative.
14. Existing catalogue and product detail pages continue to work unchanged unless an intentional integration change is needed.

## 17. Implementation plan for Claude

**Before writing code:**
1. Inspect the actual repository, routes, current catalogue, product detail pages, product schema, CMS/admin integration, pricing fields, and existing WhatsApp/enquiry flow.
2. Report how the current architecture maps to this specification, what can be reused, and what owner decisions are missing.
3. Identify whether product pricing is product-level or variant-level and whether tier/service metadata already exists.
4. Do not invent the stack or replace working components without reason.

**Build sequence:**
1. Add/extend normalized pricing and product-offering data models.
2. Add owner-approved rate-card entries and draft tier copy, gated from public publication until confirmed.
3. Implement category/type/service selectors and URL state.
4. Implement three pricing cards with responsive full feature comparison.
5. Implement filtered real product results, loading/empty/error states, and all-tier toggle.
6. Integrate actual product detail routes and selected offering state.
7. Add admin validations and price-integrity checks.
8. Add analytics, accessibility, responsive QA, and tests.
9. Run project lint, typecheck, tests, and production build; report results and unresolved decisions.

## 18. Explicit open questions for owner approval

1. What **exactly** does Bronze, Silver, and Gold include, separately for complete outfits and sewing-only?
2. Which garments/services truly support all three tiers?
3. Are rate-card figures genuine orderable minimum prices, indicative tailoring base rates, or historical negotiation anchors?
4. Which current catalogue designs map to which garment type, service, and tier? Can a design support multiple offerings?
5. What are the approved price drivers and add-on amounts for embroidery, fabric, construction, rush orders, and accessories?
6. Do customers purchase finished ready-to-wear pieces, made-to-order pieces, or both?
7. What are the approved delivery, fittings, alterations, deposit, cancellation, and refund policies?
8. Does the brand want fixed published prices, bespoke quotes, or a hybrid? Negotiation policy is not yet settled.
9. Are Agbada, Senator, and shirts covered by separate price structures?
10. Which existing site content and product prices are authoritative when they conflict with the rate card?

## 19. Instructions to the implementing AI agent

> Implement this as a **guided pricing-to-catalogue discovery page**, not a universal price calculator. Reuse the real project’s design system, data model, routes, and enquiry flow. The pricing tier cards show validated **starting prices**, while matching real products retain their own prices. Respect service-specific benefits and eligibility. Treat all example product names, higher catalogue prices, and unapproved tier entitlements as **illustrations only**. First inspect the codebase and identify missing owner decisions; do not invent production data. Produce a short architecture plan, then implement and test the approved scope.
