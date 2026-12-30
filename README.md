# KAYDEJ FITS

KAYDEJ FITS is a bespoke Nigerian menswear house. This repository is its
storefront and its admin: customers browse and configure made-to-order pieces,
then place the order in a WhatsApp conversation.

**[Read the technical walkthrough →](docs/TECHNICAL-WALKTHROUGH.md)**
Engineering decisions, source references, trade-offs and test evidence, section
by section.

## Project overview

**The problem.** Every piece is cut after it is ordered, and the order depends
on a conversation about cloth, fit and dates. A standard cart and checkout does
not fit that. Without a catalogue, though, each enquiry starts from nothing: which
piece, which fabric, what price?

**The approach.** The site does the part that can be structured, and hands a
complete, priced request to a person.

- **Discovery.** Customers arrive on collections or pieces, and narrow a listing by search, fabric, colour, size and price. Each view has its own address.
- **Configuration.** A piece page offers the choices that piece really has: complete outfit or sewing only, fabric, colour, size, add-ons, quantity and notes.
- **Pricing.** Prices come from the owner's Bronze, Silver and Gold rate card. Pieces outside it have a fixed price or read "Price on request".
- **Ordering.** The site writes a WhatsApp message with the choices, the price breakdown and the page link. A bag collects several pieces into one message. **There is no online payment**; measurements and payment are agreed in the chat.
- **Administration.** The owner manages pieces, collections, photos, prices, search copy, contact details and client testimonials at `/admin`, without a deployment.

**Where it runs.** The production address is <https://kaydejfits.com>,
connected on 30 December 2026. `www.kaydejfits.com` redirects to it. The deployed site is
also older than this branch: see [release status](#release-status).

**Engineering scope.** The project covers the full stack: data model and SQL
migrations, the catalogue data layer, rendering and caching, the storefront and
admin interfaces, technical SEO, access control, automated tests and deployment
configuration.

## Technology stack

| Technology | Version | What it does here |
| --- | --- | --- |
| Next.js, App Router | 16.3.5 | Routing, server rendering, static generation, tagged data cache, Server Actions, image and font optimisation |
| React | 19.2.8 | Server Components for pages; Client Components for the configurator, filters, bag and admin forms |
| TypeScript | 5.9 (strict) | Domain types shared by the data layer, storefront, admin and tests |
| Tailwind CSS | 4 | Styling, with design tokens in [`globals.css`](src/app/globals.css) |
| Supabase | JS client 2 | PostgreSQL, admin sign-in and photo storage |
| PostgreSQL | via Supabase | Filtering, search, sorting, facet counts and derived prices, not only storage |
| Zustand | 5 | The bag (persisted) and the service choice shared across a product page |
| Zod | 4 | Validation of sign-in, admin saves and testimonial submissions |
| GSAP | 3 | Scroll motion, loaded after the browser is idle |
| Node test runner, Playwright, axe | Node 24, Playwright 1.66 | Unit, integration, browser and accessibility tests |
| Vercel | | Hosting, preview deployments, Web Analytics and Speed Insights |

Exact versions are pinned in [`pnpm-lock.yaml`](pnpm-lock.yaml).

## Core features

### Customer storefront

- Collections, and search across all of them, with filters, sorting and numbered pages. Search and paging also work without JavaScript.
- A configurator whose total, summary and order message come from the same calculation.
- A pricing page that goes from garment, service and tier to the pieces that match.
- A bag that stores choices, never prices or notes, and prices them from the current catalogue.
- Testimonials with photos and video, sent in by clients and published only after review.
- Layouts tested from 320 px to 1280 px, keyboard-operable menus and dialogs, and reduced-motion support.

### Administration

- Pieces: full editor, plus a quick-add form that publishes a piece in one step.
- Collections: copy, cover, backdrop, order and address.
- Rate card and tiers, and an optional custom price kept inside its tier's range.
- Photos: resized in the browser, metadata stripped, uploaded straight to storage through one-time links.
- Publishing: one "Show on the site" switch per piece, separate from "Show the WhatsApp button".
- Search and sharing: optional title and description with length guidance and previews, automatic copy when they are empty, and redirects when an address changes.
- Testimonial review and site settings.

## Architecture overview

```mermaid
flowchart TB
  V[Visitor] --> SC
  CR[Search crawler] --> SC
  CR --> MAP["sitemap.xml, robots.txt"]

  subgraph Next.js
    SC["Storefront pages<br/>Server Components"]
    CC["Configurator, filters, bag<br/>Client Components"]
    SEO["src/lib/seo<br/>metadata, JSON-LD, share images"]
    DAL["src/lib/data<br/>bounded, typed reads"]
    CACHE[("Data and route cache<br/>tagged, up to 1 hour")]
    API["GET /api/bag"]
    ADM["/admin pages"]
    SA["Server Actions<br/>requireAdmin()"]
  end

  subgraph Supabase
    PG[("PostgreSQL")]
    AUTH["Auth"]
    ST["Storage"]
  end

  SC --> CC
  SC --> SEO --> DAL
  SC --> DAL
  MAP --> DAL
  CC -->|current prices| API --> DAL
  CC -->|order message| WA[WhatsApp]
  DAL -->|shared reads| CACHE --> PG
  DAL -->|searches and filters| PG

  O[Owner] --> ADM --> SA
  ADM --> AUTH
  SA -->|verify session and role| AUTH
  SA -->|write| PG
  SA -->|signed upload URL| ST
  SA -->|expire affected tags| CACHE
```

| Directory | Responsibility |
| --- | --- |
| [`src/app`](src/app) | Routes. Public pages, the admin (`admin/(panel)`), sitemap, robots, share images and the bag endpoint |
| [`src/lib/data`](src/lib/data) | The public reads of the database. Every query has a limit |
| [`src/lib/catalogue`](src/lib/catalogue) | Listing addresses and rules, row mapping, cache tags |
| [`src/lib/pricing.ts`](src/lib/pricing.ts) | What a piece costs. Pure, shared by server and browser |
| [`src/lib/seo`](src/lib/seo) | Metadata, generated copy, structured data, sitemap, share images |
| [`src/lib/admin`](src/lib/admin) | The admin check and admin-only reads |
| [`src/lib/supabase`](src/lib/supabase) | One client per trust level: public reads, service, session, browser |
| [`src/components`](src/components) | Interface, grouped by feature |
| [`src/proxy.ts`](src/proxy.ts) | Refreshes the admin session and turns signed-out visitors away early |
| [`supabase/migrations`](supabase/migrations) | Schema, access policies, triggers and indexes, in order |
| [`tests`](tests) | `unit`, `integration` (real PostgreSQL), `e2e` (real browser), `stack` (the throwaway database) |

## Rendering and performance

| Route | Rendering |
| --- | --- |
| `/`, `/collections`, `/pricing`, `/about`, `/bespoke`, `/contact`, `/testimonials`, `/bag` | Static, regenerated on change or after an hour |
| `/collections/[slug]/[product]` | Static. Up to 200 pieces at build time, the rest on their first visit |
| `/collections/[slug]`, `/search` | Per request, because the address carries filters. Plain pages use cached data |
| `/sitemap.xml`, `/sitemaps/[id]` | Static, regenerated on change |
| `/admin/**`, `/api/bag` | Per request |

- **Component boundaries.** Pages are Server Components. Product text, price, breadcrumbs and structured data are in the HTML; interactive parts are separate Client Components.
- **Caching.** Cached reads carry tags such as `product:<id>`. An admin save expires only the tags it affects.
- **Images and fonts.** AVIF and WebP with a `sizes` value per layout, one prioritised image per page, and self-hosted fonts through `next/font`.
- **JavaScript.** The testimonial form and the motion library are separate chunks, fetched when needed.
- **Database.** Listings ask for 24 rows with one photo each. Filtering, search, sorting and counts run in PostgreSQL against matching indexes.

Measurements, with their conditions, are in
[section 09 of the walkthrough](docs/TECHNICAL-WALKTHROUGH.md#09-performance-optimisation).
Mobile Largest Contentful Paint does not yet meet the 2.5 s target in lab tests.

## Technical SEO

- **Metadata** is assembled in one place, [`metadata.ts`](src/lib/seo/metadata.ts), from the editor's text or generated copy.
- **Canonical URLs** come from one configured origin. Other spellings of a listing address redirect to a single form.
- **Structured data**: `Product` and `Offer`, `BreadcrumbList`, `CollectionPage` with `ItemList`, `ClothingStore`/`Organization` and `WebSite`.
- **Sitemap** built from published data with image entries. It splits into an index above 2,500 pieces.
- **Indexation.** Filtered and searched views are `noindex, follow`; hidden pieces are 404s; preview and staging deployments are closed to crawlers.
- **Slugs.** A renamed piece or collection redirects permanently (308) from its old address.
- **Sharing.** A 1200×630 image is generated for each piece and collection.

[docs/seo-architecture.md](docs/seo-architecture.md) is the working reference,
including the custom-domain and Search Console steps.

## Getting started

**Prerequisites:** Node.js 24 and pnpm 10. Docker is needed only for the
integration and browser tests, and Google Chrome for the browser tests.

```bash
pnpm install
cp .env.example .env.local   # then fill it in
pnpm dev                     # http://localhost:3000
```

Without a database the site still builds and runs, with an empty catalogue.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | For data | Supabase project address |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | For data | Publishable key, safe in the browser |
| `SUPABASE_SECRET_KEY` | For data | **Server only.** Never commit it or give it a `NEXT_PUBLIC_` name |
| `NEXT_PUBLIC_SITE_URL` | In production | This deployment's address, used for canonical URLs |
| `STORY_IP_SALT` | No | Salts the hashed addresses used for rate limiting |
| `SITE_NOINDEX` | On staging | `1` closes the deployment to search engines |

### Database

Apply the files in [`supabase/migrations`](supabase/migrations) in name order,
with the Supabase SQL editor or `npx supabase db push`. Deploying does not apply
them. Then create an admin account:

```bash
node --env-file=.env.local scripts/create-admin.mjs you@example.com "a-strong-password"
```

To add pieces in bulk, see [docs/catalogue-import.md](docs/catalogue-import.md).

### Commands

| Command | |
| --- | --- |
| `pnpm dev`, `pnpm build`, `pnpm start` | Develop, build, serve |
| `pnpm lint`, `pnpm typecheck` | ESLint and TypeScript |
| `pnpm test` | Unit tests |
| `pnpm test:stack up`, `pnpm test:stack down` | Start or remove the throwaway test database |
| `pnpm test:integration` | Data layer and SQL against that database |
| `pnpm test:e2e` | Builds the site against that database and drives it in Chrome |

`pnpm test:e2e` leaves a build made with test data in `.next`, so run
`pnpm build` again before `pnpm start`. No test uses a real database or sends a
message.

This Next.js version differs from earlier ones. Read the matching guide in
`node_modules/next/dist/docs/` before changing routing or caching.

## Release status

As of 30 December 2026:

- This branch has not been deployed. The live site runs earlier code, so features such as the bag are not on it yet.
- The [CI workflow](.github/workflows/ci.yml) is written, but has not run on GitHub.
- [docs/IMPLEMENTATION_REPORT.md](docs/IMPLEMENTATION_REPORT.md) records the pending migrations and the release steps.

## Known limits

- An order is a WhatsApp message. The site can count how often one is started, not whether it was sent or paid.
- A listing serves at most 2,500 pages of 24 pieces. Larger ones have to be narrowed.
- Search matches the start of words. It does not correct spelling.
- The pricing page compares the first 240 pieces, and says so when there are more.
- Changes made outside the admin, by script or SQL, can take up to an hour to show.
