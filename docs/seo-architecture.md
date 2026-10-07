# SEO architecture

How search and sharing metadata is produced for KEDEJ FITS. Read this before
changing titles, structured data, the sitemap or share images.

## Data flow

```
Supabase (collections, products, product_media, site_settings, slug_redirects)
  → src/lib/data/catalogue.ts            (one cached load per request)
  → src/lib/seo/*                        (pure builders — no per-page SEO code)
  → generateMetadata() · <JsonLd> · sitemap.ts · robots.ts · opengraph-image.tsx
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
| Sitemap / robots | `src/app/sitemap.ts`, `src/app/robots.ts` |
| Revalidation after admin saves | `src/lib/seo/revalidate.ts` |
| Admin SEO panel + preview | `src/app/admin/(panel)/seo-fields.tsx` |
| Visible breadcrumbs (+ matching JSON-LD) | `src/components/layout/breadcrumbs.tsx` |

## Environment

- `NEXT_PUBLIC_SITE_URL` — the deployment's own address. Set it on every
  environment. Unset: Vercel production uses the project's production address (custom
  domain if attached, else `*.vercel.app`), previews use their own URL,
  development uses localhost, other hosts fall back to `https://kedejfits.com`.
- `SITE_NOINDEX=1` — staging. `robots.txt` disallows everything, pages are
  `noindex`, the sitemap is empty. Vercel previews are treated the same way.

## Precedence

Editor's SEO field → generated copy (`copy.ts`) → site default (root layout).
Editors only ever see two optional fields per product/collection: SEO title and
meta description. The admin panel shows exactly what will be published when
they are left empty.

## Titles and descriptions

- Title ≤ 60 characters including ` | KEDEJ FITS`. The brand suffix is added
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
| Product shown on the site (`available`) | yes | |
| Hidden product | 404, `noindex` | |
| Unknown slug | 404 | never redirected to the homepage |
| Renamed slug / moved product | 301 to the current URL | `slug_redirects`, collection change |
| `/styles/*` (legacy) | 301, `noindex` | old product address |
| `/admin/**` | `noindex` meta + `X-Robots-Tag` + `robots.txt` | |

There is deliberately **no `noindex` column**: "Show on the site" is the
single publish switch, so there is no second flag to get out of sync.

## Structured data

- Home, About, Contact: `ClothingStore`/`Organization` + `WebSite`, from site
  settings. Address only contains what the settings state (city/country).
- Collection index and collections: `CollectionPage` + `ItemList`.
- Collections and products: `BreadcrumbList` (same trail as the visible one).
- Product: `Product` with `brand`, `category`, `image`, and an `Offer` **only
  when a price is set**. "Price on request" pieces get no `Offer`.
- Not emitted: `aggregateRating`, `review`, SKU/GTIN. Testimonials carry no
  star rating and are not about a single product, so marking them up would be
  invented data.
- Journal `Article`/`BlogPosting`: not added; the journal has no real
  articles yet. When it does, add `buildArticleJsonLd` beside the others and
  an `articleMetadata()` beside `productMetadata()`.

## Revalidation

Every admin save calls `revalidateSite()`: `revalidatePath("/", "layout")` plus
the sitemap. This is lazy — pages are marked stale and rebuilt on their next
request, so it is not a site rebuild. Share images regenerate with their page.

## Slug history

`slug_redirects (kind, old_slug, target_id)` is written automatically when an
admin changes a product's or collection's address. On a 404 the page looks the
slug up there and 301s to the current URL. Names changing never changes a
URL; only editing the web address field does.

## Deploying

1. Apply `supabase/migrations/20261010090000_seo.sql` (adds `seo_title` /
   `seo_description` to `collections` and `products`, and `slug_redirects`).
   The public site keeps working without it (SEO overrides and redirects are
   simply empty), but the admin product/collection pages need it.
2. Set `NEXT_PUBLIC_SITE_URL` (and `SITE_NOINDEX=1` on staging).
3. Submit `/sitemap.xml` in Search Console.
