# KEDEJ FITS

The storefront of KEDEJ FITS, a bespoke Nigerian menswear house: an editorial
catalogue that customers browse, search and configure, and order from over
WhatsApp. The owner runs it from a private admin. There is no online payment,
by design: every piece is made to order and the conversation is part of it.

Live: <https://kedej-fits.vercel.app>. The live site may be behind this branch;
see [docs/IMPLEMENTATION_REPORT.md](docs/IMPLEMENTATION_REPORT.md).

## What it does

**For customers**

- Collections and pieces with search, fabric, colour, size and price filters, sorting and numbered pages. Every view has its own shareable address, and search and pages work without JavaScript.
- A configurator (full outfit or sewing only, tier, fabric, colour, size, fit, notes) priced from the owner's rate card.
- A bag for ordering several pieces in one WhatsApp message. It remembers choices, never prices: those are always read fresh.
- Client stories with photo and video, submitted by customers and published only after review.

**For the owner** (`/admin`)

- Pieces, collections, photos, prices, site settings, story moderation, and optional search titles and descriptions with a live preview.
- A saved change is on the site at the next visit. Renamed addresses redirect by themselves.

## Stack

Next.js 16.3 (App Router), React 19.2, TypeScript, Tailwind CSS 4, Supabase
(Postgres, Auth, Storage), Zustand (the bag), GSAP (scroll motion), Zod,
Playwright. Exact versions are in `pnpm-lock.yaml`.

> This Next.js version differs from older ones. Read the matching guide in
> `node_modules/next/dist/docs/` before changing routing or caching.

## How it fits together

```mermaid
flowchart LR
  V[Visitor or crawler] --> P["Pages<br/>server components"]
  P --> D["src/lib/data<br/>bounded, typed reads"]
  D -->|"tagged cache, up to 1 h"| C[(Next.js data cache)]
  C --> S[(Supabase Postgres)]
  D -->|"searches and filters, live"| S
  P --> SEO["src/lib/seo<br/>metadata, JSON-LD, sitemap, share images"]
  A[Owner] --> ADM["/admin<br/>Server Actions"]
  ADM -->|"requireAdmin()"| S
  ADM -->|"expires the affected tags"| C
  V --> B["Bag<br/>choices in localStorage"]
  B -->|"current prices"| API["/api/bag"] --> D
  B --> W[WhatsApp message]
```

| Where | What |
| --- | --- |
| `src/app` | Routes. Pages are server components; interactive parts are small client components. |
| `src/lib/data` | The only public reads of the database. Every query has a limit. |
| `src/lib/catalogue` | Listing URLs, filters, database row mapping, cache tags. |
| `src/lib/pricing.ts` | What a piece costs. The one source for every price shown. |
| `src/lib/seo` | Metadata, structured data, sitemap. See [docs/seo-architecture.md](docs/seo-architecture.md). |
| `src/lib/admin` | Admin-only reads, and the check that the user is an admin. |
| `supabase/migrations` | The schema, in order. |
| `tests` | `unit`, `integration` (real Postgres), `e2e` (real browser), `stack` (the throwaway database). |

### Rendering and caching

| Route | How it is served |
| --- | --- |
| `/`, `/collections`, `/pricing`, `/about`, `/bespoke`, `/contact`, `/testimonials`, `/bag` | Static, refreshed on change |
| `/collections/[slug]/[product]` | Static. The first 200 pieces are built ahead, the rest on their first visit |
| `/collections/[slug]`, `/search` | Rendered per request; plain listing pages use cached data, searches and filters read live |
| `/sitemap.xml`, `/sitemaps/[id]` | Generated from the database and cached |
| `/admin/**`, `/api/bag` | Per request, never cached as a page |

Cached reads carry tags such as `product:<id>` or `pricing`. An admin save
expires only the tags it affects. Changes made outside the admin (scripts, SQL)
show within an hour. If the database is down, pages that were already built
stay up, and the others show a retry screen instead of a false "not found".

## Setup

Needs Node 24 and pnpm 10.

```bash
pnpm install
cp .env.example .env.local   # then fill it in
pnpm dev                     # http://localhost:3000
```

| Variable | |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project address |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key; safe in the browser |
| `SUPABASE_SECRET_KEY` | **Server only.** Never commit it or prefix it with `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL` | This deployment's address, used for canonical URLs |
| `STORY_IP_SALT` | Optional. Salts the hashed addresses used for rate limiting |
| `SITE_NOINDEX` | `1` on staging |

Without a database the site still builds and runs, with an empty catalogue.

Create an admin account:

```bash
node --env-file=.env.local scripts/create-admin.mjs you@example.com "a-strong-password"
```

Adding pieces in bulk: [docs/catalogue-import.md](docs/catalogue-import.md).

### Migrations

Apply the files in `supabase/migrations` in name order, with the Supabase SQL
editor or `npx supabase db push`. Deploying does not apply them.
`20261230090000_catalogue_scale.sql` moves filtering, search and price sorting
into Postgres, and has a rollback in `supabase/rollbacks`. The site also works
without it, but each listing then covers at most 1,000 pieces.

## Commands

| | |
| --- | --- |
| `pnpm dev` / `pnpm build` / `pnpm start` | Develop, build, serve |
| `pnpm lint` / `pnpm typecheck` | Static checks |
| `pnpm test` | Unit tests |
| `pnpm test:stack up` / `down` | Start or remove the throwaway test database (needs Docker) |
| `pnpm test:integration` | Data layer and SQL, against that database |
| `pnpm test:e2e` | Builds the site against that database and drives it in Chrome |

`pnpm test:e2e` leaves a build made with test data in `.next`. Run `pnpm build`
again before `pnpm start`. No test touches a real database or sends a message.
Results are in [docs/IMPLEMENTATION_REPORT.md](docs/IMPLEMENTATION_REPORT.md).
[CI](.github/workflows/ci.yml) is set up to run all of the above.

## Deploying

The site is hosted on Vercel. For each release:

1. Apply new migrations.
2. Check `NEXT_PUBLIC_SITE_URL` in the project's environment variables.
3. Deploy, then open the homepage, a piece and `/sitemap.xml`.

Web Analytics and Speed Insights are wired in, but record nothing until they
are switched on in the Vercel dashboard. Moving to a custom domain, and setting
up Search Console: [docs/seo-architecture.md](docs/seo-architecture.md#moving-to-a-custom-domain).

## Good to know

- An order is a WhatsApp message. The site can count how often one is started, never whether it was sent or paid.
- A listing shows 24 pieces per page, up to 2,500 pages. Larger ones have to be narrowed.
- Search matches the start of words in names, descriptions, fabrics, colours and collections. It does not correct spelling.
- The pricing page compares the first 240 pieces and says so when there are more.
