# SEO architecture

How search and sharing metadata is produced for KAYDEJ FITS. Read this before
changing titles, structured data, the sitemap or share images.

## Data flow

```
Supabase (collections, products, product_media, site_settings, slug_redirects)
  → src/lib/data/catalogue.ts            (small reads, cached by tag)
  → src/lib/seo/*                        (pure builders — no per-page SEO code)
  → generateMetadata() · <JsonLd> · sitemap.xml · robots.ts · opengraph-image.tsx
```

A new product or collection needs **no code and no SEO work**: its title,
description, canonical, Open Graph/Twitter tags, share image, JSON-LD,
breadcrumbs and sitemap entry are all derived from its row.

## Where things live

| Concern | File |
| --- | --- |
| Site URL, brand, indexing switch, canonical URLs | `src/lib/seo/config.ts` |
| Length targets, title formatting, text helpers | `src/lib/seo/text.ts` |
| Generated titles/descriptions (shared with the admin preview) | `src/lib/seo/copy.ts` |
| `generateMetadata()` builders | `src/lib/seo/metadata.ts` |
| JSON-LD builders + `<JsonLd>` | `src/lib/seo/jsonld.tsx`, `organization.tsx` |
| Image alt text | `src/lib/seo/image-alt.ts` (applied in the catalogue loader) |
| Share-image renderer | `src/lib/seo/og-image.tsx` + `opengraph-image.tsx` files |
| Sitemap | `src/lib/seo/sitemap.ts`, `sitemap-entries.ts`; routes `src/app/sitemap.xml`, `src/app/sitemaps/[id]` |
| Robots | `src/app/robots.ts` |
| Which listing addresses exist | `src/lib/catalogue/query.ts` |
| Refresh after admin saves | `src/lib/catalogue/cache-tags.ts`, `src/lib/seo/revalidate.ts` |
| Admin SEO panel + preview | `src/app/admin/(panel)/seo-fields.tsx` |
| Visible breadcrumbs (+ matching JSON-LD) | `src/components/layout/breadcrumbs.tsx` |

## Environment

- `NEXT_PUBLIC_SITE_URL` — the deployment's own address. Set it on every
  environment. Unset: Vercel production uses the project's production address (custom
  domain if attached, else `*.vercel.app`), previews use their own URL,
  development uses localhost, other hosts fall back to the live
  address (`PRODUCTION_FALLBACK_URL` in `config.ts`, `https://kaydejfits.com`).
- `SITE_NOINDEX=1` — staging. `robots.txt` disallows everything, pages are
  `noindex`, the sitemap is empty. Vercel previews are treated the same way.

## Precedence

Editor's SEO field → generated copy (`copy.ts`) → site default (root layout).
Editors only ever see two optional fields per product/collection: SEO title and
meta description. When they are left empty, the admin panel previews the generated copy with the
same functions. One difference is known: for a piece priced from the rate card,
the previewed description says "Price on request" and the published one states
the price.

## Titles and descriptions

- Title ≤ 60 characters including ` | KAYDEJ FITS`. The brand suffix is added
  only when it fits (`formatTitle`).
- Descriptions aim for 120–160 characters and end on a sentence boundary.
- Products: a real description (≥ 90 chars) is used as-is; otherwise copy is
  composed from name, collection, fabric choices, price and the made-to-order
  line, in priority order, until the target length.
- Prompts such as "Help me choose" are never treated as product attributes.
- No `meta keywords`.

## Indexing policy

| Page | Indexed | Why |
| --- | --- | --- |
| Static public pages | yes | |
| Collection with ≥ 1 shown piece | yes | |
| Collection with no shown pieces | `noindex`, not in sitemap | thin content |
| Page 2, 3… of a collection | yes, canonical to itself | different pieces from page 1 |
| Searched, filtered or sorted listing, `/search` | `noindex, follow` | the same pieces in another arrangement |
| A page number past the end | 404 | |
| Another spelling of a listing address | 308 to the one canonical spelling | no endless parameter combinations |
| Piece shown on the site (`available`) | yes | |
| Shown, but not taking orders | yes; the page says so, `OutOfStock` | still useful to a visitor |
| Hidden piece | 404, `noindex` | |
| Unknown slug | 404 | never redirected to the homepage |
| Renamed slug / moved piece | 308 to the current URL | `slug_redirects`, collection change |
| `/styles/*` (legacy) | 308, `noindex` | old piece address |
| `/admin/**` | `noindex` meta + `X-Robots-Tag` + `robots.txt` | kept private by sign-in, not by these |

Redirects are `permanentRedirect()`, which answers **308**, not 301. Google
treats the two alike. A database failure is never a 404: the last good page is
served, or an error (5xx) that crawlers retry.

There is deliberately **no `noindex` column**: "Show on the site" is the
single publish switch, so there is no second flag to get out of sync.

## Structured data

- Home, About, Contact: `ClothingStore`/`Organization` + `WebSite`, from site
  settings. Address only contains what the settings state (city/country).
- Collection index and collections: `CollectionPage` + `ItemList`.
- Collections and products: `BreadcrumbList` (same trail as the visible one).
- Product: `Product` with `brand`, `category`, `image`, and an `Offer` **only
  when a price is set**. "Price on request" pieces get no `Offer`.
  Availability is `MadeToOrder`, or `OutOfStock` when orders are paused.
  Ordering happens over WhatsApp, so don't assume Google's merchant listings
  will accept these pages.
- Not emitted: `aggregateRating`, `review`, SKU/GTIN. Testimonials carry no
  star rating and are not about a single product, so marking them up would be
  invented data.
- Journal `Article`/`BlogPosting`: not added; the journal has no real
  articles yet. When it does, add `buildArticleJsonLd` beside the others and
  an `articleMetadata()` beside `productMetadata()`.

## Sitemap

`/sitemap.xml` lists the pages, the collections that have pieces, and every
published piece with its photos. `lastmod` comes from the data and is left out
where nothing records one. Above 2,500 pieces it becomes an index of
`/sitemaps/pages.xml` and `/sitemaps/pieces-1.xml`, `-2`…, with no change
needed. Pieces are ordered by creation date, so new ones join the last file.
The protocol allows 50,000 per file; smaller files regenerate faster.

## Freshness

Every cached read is tagged with what it depends on, and pages inherit the
tags. An admin save expires the affected tags with `updateTag()`, so the pages,
share images and sitemap showing that data are rebuilt on their next visit and
no others are. Changes made outside the admin show within an hour.

## Slug history

`slug_redirects (kind, old_slug, target_id)` is written automatically when an
admin changes a product's or collection's address. On a 404 the page looks the
slug up there and redirects (308) to the current URL. Names changing never changes a
URL; only editing the web address field does.

## Deploying

1. Apply the migrations in `supabase/migrations`. The public site keeps
   working without the newest one, but the admin may need it.
2. Set `NEXT_PUBLIC_SITE_URL` (and `SITE_NOINDEX=1` on staging).

## Search Console

All of this is done by hand by the owner of the Google account.

1. For `kedej-fits.vercel.app`, add a **URL-prefix** property. For a custom
   domain, add a **Domain** property, verified with a DNS record.
2. Verify the URL-prefix property with the HTML file: put the file Google gives
   you in `public/` and deploy. It isn't a secret, and it must stay there.
3. Submit `sitemap.xml`.
4. Inspect the homepage, one collection and one piece. Check that the
   user-declared canonical is the page's own address, then request indexing.
5. Weekly at first: **Pages** (unexpected 404s, duplicates, "Crawled, currently
   not indexed"), then **Performance**.

Correct tags make a page eligible. Only Search Console shows whether it is
indexed, and nothing here promises a ranking.

## Moving to a custom domain

`kaydejfits.com` was connected on 30 December 2026 (steps 1 and 2): DNS is at
Namecheap, and `www` redirects to the bare domain (308). The full sequence:

1. Vercel → Project → Domains: add the domain and its `www` form. Make one
   primary and redirect the other to it.
2. Create the DNS records Vercel shows. Wait until Vercel reports the
   configuration as valid and `https://` opens without a certificate warning.
3. Set `NEXT_PUBLIC_SITE_URL` to the primary address, for Production only, and
   redeploy. Change `PRODUCTION_FALLBACK_URL` in `src/lib/seo/config.ts` too.
4. Check the page source: canonical, `og:url` and the sitemap use the new
   address.
5. **Only then** redirect `kedej-fits.vercel.app` to the new domain (308) in
   Vercel → Domains. Earlier, canonicals would point at an address that
   redirects.
6. Request the `http://`, `www` and old addresses. Each should reach the final
   page without a loop.
7. Search Console: add the domain property, submit the new sitemap, use Change
   of Address if it is offered, and watch both properties for a few weeks. Keep
   the old redirect for at least a year.
8. Supabase → Authentication → URL Configuration: update the site address.
