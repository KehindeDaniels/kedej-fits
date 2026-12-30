# KAYDEJ FITS: technical walkthrough

How the storefront is built, why it is built that way, and what each choice
costs. The [README](../README.md) covers what the product does and how to run it.

Everything here describes code in this repository. Where something is written but
not deployed, not measured or not done, it says so. Results are from
30 December 2026.

**Short on time?** Read [03](#03-catalogue-architecture-and-database-efficiency),
[04](#04-caching-and-revalidation) and [05](#05-technical-seo-implementation), or go to the
[quick reference](#15-reviewer-quick-reference-guide).

| | |
| --- | --- |
| [01 Architecture](#01-application-architecture-and-maintainability) | [09 Performance](#09-performance-optimisation) |
| [02 Rendering](#02-rendering-strategy) | [10 Security](#10-authentication-authorisation-and-security) |
| [03 Catalogue and database](#03-catalogue-architecture-and-database-efficiency) | [11 Loading and errors](#11-loading-states-and-error-handling) |
| [04 Caching](#04-caching-and-revalidation) | [12 Accessibility](#12-accessibility-and-responsive-design) |
| [05 Technical SEO](#05-technical-seo-implementation) | [13 Testing and deployment](#13-testing-deployment-and-production-readiness) |
| [06 Admin-driven SEO](#06-admin-driven-seo-and-business-implications) | [14 Engineering challenges](#14-significant-technical-challenges-and-engineering-decisions) |
| [07 Configuration and pricing](#07-product-configuration-and-pricing) | [15 Quick reference](#15-reviewer-quick-reference-guide) |
| [08 State](#08-state-management-and-data-flow) | |

---

## 01. Application architecture and maintainability

**Requirement.** One owner runs the shop. New pieces and collections must appear
with no code change, and the page, its search metadata, its structured data and
its order message must never disagree about a name or a price.

**Implementation.** One Next.js application holds the storefront and the admin.
Routes are thin. The rules live in modules that know nothing about React.

```mermaid
flowchart TB
  subgraph Routes["src/app"]
    PUB["Public routes"]
    ADMIN["admin/(panel)<br/>pages and Server Actions"]
    FILES["sitemap, robots,<br/>share images, /api/bag"]
  end
  subgraph Pure["Pure modules, safe on server and client"]
    QUERY["catalogue/query.ts<br/>listing rules and addresses"]
    PRICE["pricing.ts, bag.ts, whatsapp.ts"]
    COPY["seo/copy.ts, seo/text.ts"]
    TAGS["catalogue/cache-tags.ts"]
  end
  subgraph Server["Server-only modules"]
    DATA["data/*<br/>public reads"]
    DAL["admin/*<br/>requireAdmin(), admin reads"]
    CLIENTS["supabase/cached.ts, admin.ts, server.ts"]
  end
  DB[("PostgreSQL, Auth, Storage")]

  PUB --> DATA
  FILES --> DATA
  ADMIN --> DAL
  ADMIN --> TAGS
  PUB --> COPY
  DATA --> QUERY
  DATA --> PRICE
  DATA --> TAGS
  DATA --> CLIENTS
  DAL --> CLIENTS
  CLIENTS --> DB
```

- **Routes.** Public pages follow the address structure: [`collections/[slug]`](../src/app/collections/%5Bslug%5D/page.tsx) and [`collections/[slug]/[product]`](../src/app/collections/%5Bslug%5D/%5Bproduct%5D/page.tsx). The admin sits in a [`(panel)` route group](../src/app/admin/%28panel%29/layout.tsx), so its layout and access check wrap every admin page except `/admin/login`.
- **Data access.** Components never build queries. The catalogue is read through [`data/catalogue.ts`](../src/lib/data/catalogue.ts), and [`rows.ts`](../src/lib/catalogue/rows.ts) turns rows into the types in [`types/catalogue.ts`](../src/types/catalogue.ts), so public components do not depend on column names.
- **Business rules.** [`pricing.ts`](../src/lib/pricing.ts), [`query.ts`](../src/lib/catalogue/query.ts), [`cache-tags.ts`](../src/lib/catalogue/cache-tags.ts) and [`bag.ts`](../src/lib/bag.ts) are pure functions. The same `buildQuote()` runs in the browser and in unit tests without mocks.
- **Server boundary.** Modules that read data or hold the secret key import `server-only`, so importing one into a Client Component fails the build.
- **Types.** TypeScript is strict. A listing card receives `ProductListItem`, a deliberate subset of `Product`, so a listing cannot start sending full product records without a type change.

**Benefit.** A new collection is a database row. It gets a page, a menu entry,
filters, metadata, breadcrumbs, structured data and a sitemap entry from the
same functions as every other collection.

**Trade-off.** Supabase rows are typed as `any` where they enter `rows.ts`,
because no database types are generated. The cast is kept to the mapping layer,
but a renamed column would be caught by the integration tests, not the compiler.

## 02. Rendering strategy

**Requirement.** Product facts should be in the first HTML response, for
customers on slow phones and for crawlers. Pages must still reflect an admin
save straight away.

| Route | Mode in the build output | Reason |
| --- | --- | --- |
| [Home](../src/app/page.tsx), [collections index](../src/app/collections/page.tsx), [pricing](../src/app/pricing/page.tsx) | Static, revalidate 1 h (ISR) | Same for everyone, changes only on a save |
| [Piece](../src/app/collections/%5Bslug%5D/%5Bproduct%5D/page.tsx) | SSG with ISR | Same for everyone; the configurator runs in the browser |
| [Collection listing](../src/app/collections/%5Bslug%5D/page.tsx), [search](../src/app/search/page.tsx) | Dynamic (SSR) | The address carries filters, sorting and a page number |
| [Admin](../src/app/admin/%28panel%29/layout.tsx) | Dynamic (SSR) | Depends on the session cookie |
| [Sitemap](../src/app/sitemap.xml/route.ts) | `force-static`, revalidate 1 h | Expensive to build, shared by all crawlers |

**Building product pages.** `generateStaticParams()` returns the first 200
published pieces in display order, from
[`getPrerenderedProductPaths()`](../src/lib/data/catalogue.ts). Any other piece
is rendered on its first visit and then served statically. Build time is
therefore bounded and does not grow with the catalogue.

**Server and client.** Of 98 `.tsx` files in `src`, 36 are Client Components. On
a piece page, the heading, description, breadcrumbs, JSON-LD, related pieces and
layout render on the server. Four parts hydrate because they react to the
customer: the gallery, the price, the save button and the configurator. Client
Components are server-rendered too, so the price is in the HTML:

```tsx
// src/app/collections/[slug]/[product]/page.tsx (abridged)
<JsonLd data={buildProductJsonLd(product, locationLine)} />
<h1>{product.name}</h1>
<ProductPrice product={product} />
<p>{product.description}</p>
<ProductConfigurator product={product} />
```

[`seo.spec.ts`](../tests/e2e/seo.spec.ts) fetches a piece over plain HTTP, with no
browser, and checks that the visible price and the structured price are both in
the response.

**Trade-off: listings are not static.** Plain listings were briefly served by a
separate static route. Next's client router assumes query parameters do not
change which route answers an address, so after filtering and pressing Back,
customers saw the wrong pieces. One dynamic route fixed it. The cost is a render
per request, reduced by reading plain pages from the data cache.

## 03. Catalogue architecture and database efficiency

**Data model.** `collections` has many `products`, and a product has many
`product_media`. `rate_card` and `price_tiers` hold prices, and `slug_redirects`
holds old addresses. The schema is in
[`20261008120000_catalogue.sql`](../supabase/migrations/20261008120000_catalogue.sql)
and later migrations. A collection cannot be deleted while it has pieces
(`on delete restrict`).

### What was replaced

The first version had one function, `loadCatalogue()`. Every page that showed a
product read every collection, product, photo and price link, then filtered in
memory. That was simple, and everything on a page agreed because it came from one
read. It had three faults:

1. **Cost followed the catalogue, not the page.** A piece page loaded all pieces.
2. **It would have failed silently.** Supabase's API caps a response at 1,000 rows by default, so piece 1,001 would have disappeared with no error.
3. **Outages looked like an empty shop.** A failed read returned empty arrays, so a real piece became a 404.

### What it does now

```mermaid
flowchart LR
  URL["/collections/suits?colour=navy&page=2"] --> PARSE["parseCatalogueQuery()<br/>validate against real facets"]
  PARSE --> CANON{"Canonical<br/>spelling?"}
  CANON -->|no| R308["308 to the canonical address"]
  CANON -->|yes| Q["queryPieces()<br/>24 rows, 1 photo each"]
  Q --> PG[("PostgreSQL<br/>filter, search, order, count")]
  PG --> MAP["toListItem()"] --> PAGE["Page, metadata, JSON-LD"]
```

- **Bounded reads.** Each public query names its columns and has a limit. A listing card reads one photo; a piece page reads them all.
- **Filtering and sorting** use array containment, a price range and an `ORDER BY` in PostgreSQL. Each order ends in `id`, so it is total and paging cannot repeat or skip a piece.
- **Search** uses a stored `tsvector` with a GIN index. `searchTokens()` keeps only letters and digits, at most six words, and matches each as a prefix. It uses the `simple` configuration because stemming is wrong for names such as "Aso-oke".
- **Facets** come from `catalogue_facets()`. It groups identical option sets before unnesting them, because a large catalogue repeats a few hundred combinations.
- **Indexes** are partial (`where available`), one per listing order, with and without a collection. See [`20261230090000_catalogue_scale.sql`](../supabase/migrations/20261230090000_catalogue_scale.sql).
- **Query deduplication.** React's `cache()` shares a read between `generateMetadata()`, the page and its JSON-LD in one render.

**Deep pages.** `OFFSET` builds each skipped row, including its joined photo and
collection. Past page 10, the query reads only ids from the index and then loads
those 24 cards:

```ts
// src/lib/data/catalogue.ts, queryPieces()
const deep = from >= DEEP_OFFSET;
let select = createPublicReadClient(tags)
  .from("products")
  .select(deep ? "id" : LIST_COLUMNS, filtered ? { count: "exact" } : undefined)
  .eq("available", true);
```

**Sorting by a computed price.** A piece's price is derived from the rate card in
TypeScript, but PostgreSQL has to sort by it. The migration adds `list_price`,
kept current by triggers on `products`, `rate_card` and `price_tiers`. It is used
only to sort and filter; the price shown always comes from `pricing.ts`. That puts
one rule in two languages, so
[`catalogue.test.ts`](../tests/integration/catalogue.test.ts) compares them over
504 combinations of garments, tiers and custom prices.

**Growth.** The read paths were measured with about 48,000 invented pieces in a
local database ([section 09](#database-reads-at-scale)). That supports the query
design. It says nothing about hosted latency or many simultaneous customers. The
real catalogue had 42 pieces when that was recorded.

**Limits.**

- Numbered pages were chosen over cursors because each one can be linked and crawled. They stop at page 2,500.
- Facet counts describe the whole collection, not the current filter combination.
- Without the scale migration, listings fall back to filtering at most 1,000 pieces in memory. This lets code and schema be released in either order, at the price of a second path to maintain. The tests check that both give the same answers.

## 04. Caching and revalidation

**Requirement.** Serve cached pages, but show the owner's change on the next
visit, and do not rebuild the whole site for one price.

### Four separate layers

| Layer | Mechanism | Lifetime |
| --- | --- | --- |
| Request memoisation | React `cache()` around the data functions | One server render |
| Persistent data cache | `fetch` with `next: { tags, revalidate: 3600 }` in [`createPublicReadClient()`](../src/lib/supabase/cached.ts) | Until a tag expires, or an hour |
| Route cache | Static pages, share images and sitemap files | As the reads they were built from |
| Browser | Next's client router; the bag and saved pieces in `localStorage` | Navigation; until removed |

**Keys and tags.** There are no hand-written cache keys. Supabase reads are HTTP
requests, so Next derives the key from the request, and different columns or
filters are different entries. Tags are declared once in
[`cache-tags.ts`](../src/lib/catalogue/cache-tags.ts):

| Tag | Marks |
| --- | --- |
| `product:<id>`, `product-slug:<slug>` | Reads of one piece |
| `collection-products:<id>` | Listings of one collection |
| `products` | The all-pieces listing, pricing page and sitemap |
| `collections`, `pricing`, `settings`, `featured`, `piece-names`, `redirects`, `stories` | What their names say |

A static route inherits the tags of the reads it made. Expiring a tag therefore
reaches its page, metadata, share image and sitemap without a list of paths.

**What is not cached.** Searches and filters have unlimited combinations and would
fill the cache with entries used once, so they use `no-store`.

### What each save expires

| Save | Tags | Effect |
| --- | --- | --- |
| Piece: copy, options, photos | `products`, its `product:` and `product-slug:`, its `collection-products:` | Its page and share image, its collection, pricing page, sitemap |
| Piece: own price | The same | The same. Price sorting is also current, by trigger |
| Piece: search title or description | The same | Metadata is built from the piece's row, so it needs no separate path |
| Piece: published or hidden | The same, plus `piece-names`, and `featured` if featured | Page becomes live or a 404; listings and sitemap follow |
| Piece: moved or renamed | Tags for **both** the old and new state, plus `redirects` for a new address | Old address redirects; both collections refresh |
| Rate card or tiers | `pricing` | Each page that shows a price |
| Collection | `collections`, `products`, plus `redirects` if its address changed | Menus, breadcrumbs, its pieces, sitemap |

`productChangeTags(before, after)` is a pure function of the two states, so this
table is covered by [unit tests](../tests/unit/cache-tags.test.ts).

```mermaid
sequenceDiagram
  actor Owner
  participant Form as Product form
  participant Action as saveProduct()
  participant DB as PostgreSQL
  participant Cache as Next.js cache
  actor Visitor

  Owner->>Form: Change the price, save
  Form->>Action: FormData
  Action->>Action: requireAdmin(), validate
  Action->>DB: Read the state before
  Action->>DB: Update the piece
  DB->>DB: Trigger updates list_price and search words
  Action->>DB: Read the state after
  Action->>Cache: updateTag() for each affected tag
  Action-->>Form: "Saved — the site is updated."
  Visitor->>Cache: Request the piece
  Cache->>DB: Entry expired: read again
  DB-->>Cache: Current row
  Cache-->>Visitor: New page, then cached
```

**Why `updateTag()`.** It expires an entry, so the next request waits for current
data. `revalidateTag()` with the `max` profile would serve the old page once more
while it refreshed. For a price, one slower request is better than one wrong
answer. `updateTag()` works only in Server Actions, which is where every admin
write happens.

**Keeping private data out.** The admin uses
[`createServiceClient()`](../src/lib/supabase/admin.ts), which adds no cache
options, and its pages are dynamic. Only `createPublicReadClient()` can write to
the shared cache. One point to know: a hidden piece's row can enter that
server-side cache if its address is requested, because the lookup must tell "hidden"
from "missing". The page returns a 404 either way.

**Evidence.** [`state.spec.ts`](../tests/e2e/state.spec.ts) signs in, changes a
price, finds it on the piece and its collection at the next request, and checks
that another piece's page caused no database read.

**Trade-off.** Changes made outside the admin expire nothing and can take an hour
to appear.

## 05. Technical SEO implementation

### Metadata architecture

Pages do not write their own title, canonical or Open Graph tags. They call a
function in [`metadata.ts`](../src/lib/seo/metadata.ts), and each of those ends in
`buildMetadata()`:

```ts
// src/lib/seo/metadata.ts (abridged)
const url = `${canonicalUrl(path)}${query ? `?${query}` : ""}`;
return {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  robots: robotsFor(index, follow),
  openGraph: { type: "website", siteName: SITE_NAME, locale: LOCALE, url, title, description },
  twitter: { card: "summary_large_image", title, description },
};
```

One `url` feeds both the canonical and `og:url`, so they cannot differ.

| Page | Source |
| --- | --- |
| Piece | `productMetadata()` with `resolveProductSeo()` |
| Collection | `collectionPageMetadata()` with `resolveCollectionSeo()`. Later pages get "(page 2)" in the title |
| Fixed pages | `pageMetadata()`. Copy names the live collections, so adding one updates it |
| Unavailable content | `noIndexMetadata()` |

**Fallbacks.** The editor's text is used first, then copy generated in
[`copy.ts`](../src/lib/seo/copy.ts), then the default in the
[root layout](../src/app/layout.tsx). A written description of 90 characters or
more is summarised on a sentence boundary. A shorter one is extended with the
fabrics, price and how to order, in priority order, while the text still fits 160
characters. Prompts such as "Help me choose" are not treated as fabrics. The
brand is added to a title only if the result stays within 60 characters.

**No default canonical.** The root layout omits it on purpose. A page that forgot
its own would otherwise inherit the homepage's and ask to be dropped from the
index.

**Domain.** `getSiteUrl()` in [`config.ts`](../src/lib/seo/config.ts) is the only
source of the origin: `NEXT_PUBLIC_SITE_URL`, then Vercel's own variables, then a
fallback. The fallback is `https://kaydejfits.com`, changed only once that domain
resolved: canonicals pointing at a domain that does not would be worse than the
longer Vercel address. The switch is described in
[seo-architecture.md](seo-architecture.md#moving-to-a-custom-domain).

**Share images.** Each piece and collection has an
[`opengraph-image.tsx`](../src/app/collections/%5Bslug%5D/%5Bproduct%5D/opengraph-image.tsx)
that calls [`renderOgImage()`](../src/lib/seo/og-image.tsx). It draws a 1200×630
card with the name, collection and main photo. Catalogue photos are WebP, which
the renderer cannot read, so `sharp` converts them first. If the photo cannot be
loaded, the card is drawn with text only.

### Structured data

[`jsonld.tsx`](../src/lib/seo/jsonld.tsx) builds plain objects, and `<JsonLd>`
renders them on the server.

| Page | Entities |
| --- | --- |
| Home, about, contact | `ClothingStore` + `Organization`, `WebSite` |
| Collections index | `CollectionPage` with `ItemList` |
| Collection, unfiltered | `CollectionPage` with `ItemList`, `BreadcrumbList` |
| Piece | `Product` with `Brand`, `Offer` when priced, `BreadcrumbList` |

The markup matches the page because it is built from the same values.
[`Breadcrumbs`](../src/components/layout/breadcrumbs.tsx) renders its visible links
and its JSON-LD from one `trail` array. The offer uses `displayPrice()`, the
function behind card prices:

```ts
// src/lib/seo/jsonld.tsx, buildProductJsonLd() (abridged)
const availability =
  product.available && product.whatsappEnabled
    ? "https://schema.org/MadeToOrder"
    : "https://schema.org/OutOfStock";
const price = displayPrice(product);
// "Price on request" pieces have no price to state, so they carry no Offer.
offers: price ? { "@type": "Offer", url, price, priceCurrency: product.currency, availability } : undefined,
```

`MadeToOrder` is used because nothing is held in stock. Ratings, reviews, SKUs and
stock levels are left out because the business has none to state: testimonials have
no star rating and are not about one product. `<` is escaped in the output, so
catalogue text cannot close the script element.

**Limitation.** Orders are taken in WhatsApp, not on the page. Google may not
accept these pages for merchant listings, even though the markup is accurate.

### Sitemap architecture

- **Source.** [`sitemap-entries.ts`](../src/lib/seo/sitemap-entries.ts) reads published pieces, and collections that have at least one. Hidden pieces and empty collections are left out, by the same rules as the pages' robots tags.
- **Images.** Each piece lists its photos with Google's image extension.
- **Dates.** `lastmod` is the row's `updated_at`. Fixed pages have no recorded date, so the field is omitted, not filled with today's date.
- **Refresh.** The reads carry `products`, `collections` and `pricing`, so a save expires the file.
- **Failure.** A failed read throws, so an outage never replaces a good sitemap with an empty one.
- **Size.** Up to 2,500 pieces, [`/sitemap.xml`](../src/app/sitemap.xml/route.ts) is one file. Above that, the same address becomes an index of [`/sitemaps/pages.xml` and `/sitemaps/pieces-N.xml`](../src/app/sitemaps/%5Bid%5D/route.ts). Pieces are ordered by creation date, so a new one joins the last file.

It is a route handler because the `app/sitemap.ts` convention cannot switch
between a sitemap and an index at one address. The splitting logic exists and is
unit-tested, but the live catalogue is far too small to use it. One possible
improvement is a tag per file: today a save expires them all.

### Crawlability and indexation

These are two different controls. `robots.txt` decides what a crawler may
**fetch**. A `noindex` directive decides what may be **listed**, and works only if
the crawler can fetch the page to read it. A URL blocked in `robots.txt` can still
be indexed from links alone.

Filtered listings therefore stay crawlable and carry `noindex, follow`. They are
not blocked in [`robots.ts`](../src/app/robots.ts), because a blocked page could
not deliver its `noindex`.

| Address | Response |
| --- | --- |
| Plain listing, and pages 2, 3… | Indexable, canonical to itself. Page 2 holds different pieces from page 1 |
| Search, filter or sort | `noindex, follow` |
| `?page=1`, `?colour=navy`, reordered parameters | 308 to the one canonical spelling |
| Page past the end | 404 |
| Hidden or unknown piece | 404 with `noindex` |
| Renamed piece or collection | 308, from `slug_redirects` |
| Piece under its former collection | 308 to its current one |
| `/admin/**` | Sign-in required, plus `noindex` metadata, an `X-Robots-Tag` header and a `robots.txt` rule |
| Preview or staging deployment | `robots.txt` disallows all, pages are `noindex`, sitemap is empty |

**One address per state.** Filters can multiply into endless parameter
combinations. `catalogueQueryString()` writes parameters in a fixed order and
drops defaults, and values must exist in the collection's real facets.
`resolveListing()` in [`listing.ts`](../src/lib/catalogue/listing.ts) redirects
anything else. Unrelated parameters, such as campaign tags, do not trigger a
redirect, and the canonical leaves them out.

**Admin and `robots.txt`.** The admin is blocked from crawling, so crawlers will
not normally read its `noindex`. That is acceptable there because sign-in is what
protects it; the other signals are a second line.

**Redirect codes.** `permanentRedirect()` sends 308, not 301. Google treats both
as permanent.

### Product discovery flow

```mermaid
flowchart LR
  A["Owner ticks<br/>'Show on the site'"] --> B[("products.available<br/>= true")]
  B --> C["Affected tags expire"]
  C --> D["Piece page answers 200"]
  C --> E["Collection page<br/>links to it"]
  C --> F["Sitemap lists it<br/>with lastmod and images"]
  D --> G["Canonical, robots,<br/>Product JSON-LD"]
  E --> H["Crawler finds the address"]
  F --> H
  H --> I["Crawler reads the page"]
  G --> I
  I --> J{"Search engine decides<br/>whether to index and rank"}
```

The application controls everything up to the last step. Listing a page in a
sitemap does not guarantee that it is indexed or ranked. Search Console is not
connected, so no indexing data is claimed here.

## 06. Admin-driven SEO and business implications

**Requirement.** The owner is not an SEO specialist and publishes pieces alone.
Good search copy has to be the default, not a task.

**Implementation.** [`SeoFields`](../src/app/admin/%28panel%29/seo-fields.tsx) is one
panel shared by the piece and collection forms.

| Function | How it works |
| --- | --- |
| Title and description | Two optional fields. Empty means "write it for me" |
| Length guidance | A live count against 50–60 and 120–160 characters, coloured above the maximum. It guides and does not block |
| Search preview | Title, address and description as a result might show them |
| Sharing preview | Title, description and main photo in a link card |
| Automatic copy | `generateProductTitle()` and `generateProductDescription()`, the storefront's own functions, run in the browser as the owner types |
| Publishing | "Show on the site" decides the page, listings, sitemap and indexing together. There is no separate `noindex` switch to fall out of step |
| Address | Suggested from the name by `slugify()`, then independent: renaming a piece does not move its page |
| Alternative text | Editable per photo. When it is empty, [`productImageAlt()`](../src/lib/seo/image-alt.ts) describes the shot, piece and collection |
| Share image | Generated from the name, collection and main photo |

**From form to search result.**

1. `SeoFields` posts `seoTitle` and `seoDescription` with the rest of the form.
2. [`saveProduct()`](../src/app/admin/%28panel%29/catalogue-actions.ts) calls `requireAdmin()`, validates, trims the two fields to 120 and 300 characters, and stores an empty field as `null`.
3. The database repeats those limits as `CHECK` constraints ([`20261010090000_seo.sql`](../supabase/migrations/20261010090000_seo.sql)).
4. If the address changed, `rememberSlug()` records the old one.
5. `refreshTags(productChangeTags(before, after))` expires the affected pages.
6. At the next visit, `productMetadata()` reads the new row.

**What this means for the business.** The owner can publish, rename or withdraw a
piece without a developer or a deployment. Quick add needs a name, collection,
garment, tier and photo; address, options and metadata are filled in. Every piece
gets a title, description, share image and structured data to one standard. No
effect on traffic or sales has been measured, so none is claimed.

**Limitations.**

- The previews approximate. Search engines cut by pixel width and may write their own text. The sharing preview shows the photo, not the generated card.
- For a piece priced from the rate card, the automatic description in the preview says "Price on request", while the published one states the price. The form passes only the fixed-price field to the generator. Editor-written descriptions are not affected.

## 07. Product configuration and pricing

**Requirement.** The owner prices by garment, tier (Bronze, Silver, Gold) and
service: a complete outfit, or sewing only with the customer's cloth. Nobody
should retype a price per product.

**Model.** A piece stores links, not a total: `garments`, one tier and optional
`add_ons`. A three-piece suit is `suit` + `waistcoat`.
`resolveProductPricing()` in [`pricing.ts`](../src/lib/pricing.ts) joins those to
the rate card, so one rate change reprices each piece that uses it.

```ts
// src/lib/pricing.ts (comment added)
export function garmentsPrice(items: RateCardItem[], tier: TierId, mode: ServiceMode) {
  if (items.length === 0) return undefined;
  let sum = 0;
  for (const item of items) {
    const price = item.prices[mode][tier];
    if (price == null) return undefined; // one garment not offered: the piece isn't either
    sum += price;
  }
  return sum;
}
```

`undefined` is the important result. A blank on the rate card means "not
offered". It must never count as zero, because that would underquote the outfit.

**Custom prices.** A piece may have its own complete-outfit price, from its tier's
rate up to just under the next tier's. `customPriceError()` checks this in the form
as the owner types, in the Server Action on save, and each time a price is
resolved. If the rate card later moves and leaves the custom price out of range,
it is ignored, not adjusted. The admin list then marks it "custom price out of
range".

**Configurator.**
[`ProductConfigurator`](../src/components/product/product-configurator.tsx) holds the
choices and renders the result of `buildQuote()`. It does no arithmetic of its own.

- Fabric, colour, size and quantity do not change the unit price. Service and add-ons do.
- **Invalid combinations are not offered.** The service switch appears only when both services are priced. Sewing only hides the fabric choice, since the customer supplies it. `availableAddOns()` drops extras with no rate for the current tier and service, and the quote skips any that were ticked before the switch.
- Quantity is held between 1 and 20 by `clampQuantity()`, in the control, the quote and stored bags.

**Ordering.** The quote goes to `buildConfiguredEnquiryMessage()` in
[`whatsapp.ts`](../src/lib/whatsapp.ts), and the button is a `wa.me` link holding the
text. The summary on the page and the message are the same `Quote` object.

**Displayed and authoritative prices.** The browser calculates the total from
rates the server sent, and the customer can edit the message before sending it.
The message is therefore a request, not a commitment. The rate card is the
authority, and the business confirms the price in the chat. No server-side order
total exists, because no order is recorded and no payment is taken. If payment
were added, `buildQuote()` would have to run on the server against current rates;
being pure, it could move unchanged.

**Tests.** [`pricing.test.ts`](../tests/unit/pricing.test.ts) covers ranges and
custom prices. [`product.spec.ts`](../tests/e2e/product.spec.ts) reads the total,
size and notes out of the real WhatsApp link.

## 08. State management and data flow

| State | Where | Why there |
| --- | --- | --- |
| Catalogue, rates, settings | Server, passed as props | One source. No client copy to go stale |
| Listing filters, sort, page | The URL | Shareable, crawlable, and Back works |
| Pricing page selection | React state, mirrored to the URL with `replaceState` | Shareable without a server request per click |
| Fabric, colour, size, notes | `useState` in the configurator | Used by one component, on one visit |
| Complete outfit or sewing only | Zustand, in memory ([`use-service-mode.ts`](../src/components/product/use-service-mode.ts)) | The header price and the configurator are separate components and must agree |
| Bag | Zustand with `persist` ([`bag-store.ts`](../src/components/bag/bag-store.ts)) | Must survive a reload and be read from the header |
| Saved pieces | `localStorage` with `useSyncExternalStore` ([`save-button.tsx`](../src/components/collection/save-button.tsx)) | A list of ids, too small for a store |
| Site settings in client code | React context | Set once in the layout and read-only |
| Admin forms | `useActionState` and `FormData` | The server is the validator |

**The bag stores choices only.** It never stores a price, a name or the customer's
notes. An old bag cannot quote an old price, and measurements typed into notes do
not stay on a shared device. Stored data is treated as untrusted: `parseLines()`
rebuilds each line and discards what does not fit.

**One interaction, end to end.**

1. The customer turns on "Sewing only". `useServiceMode()` updates the shared store.
2. The header price and the configurator both re-render. The fabric group disappears.
3. `buildQuote()` recalculates, and the summary and WhatsApp link follow from its result.
4. "Add to bag" stores the piece id, service, valid add-ons, options and quantity. An identical line increases its quantity.
5. The bag page sends the ids to [`/api/bag`](../src/app/api/bag/route.ts) and gets current names, photos and rates, for published pieces only.
6. `priceLine()` prices each line. A withdrawn piece, or a service no longer offered, is explained and left out of the total.
7. `buildBagMessage()` writes one message for the whole bag.

**Trade-off.** The bag belongs to one browser. There are no customer accounts, so
it does not follow the customer to another device.

## 09. Performance optimisation

### What the code does

**Largest Contentful Paint**

- A piece's first photo loads eagerly with `fetchPriority="high"`, and other catalogue photos are lazy ([`catalogue-plate.tsx`](../src/components/collection/catalogue-plate.tsx)). In a collection's hero, the front photo has high priority too; the backdrop is eager only ([`collection-hero.tsx`](../src/components/collection/collection-hero.tsx)).
- The homepage has separate phone and desktop compositions, both in the DOM. [`cinematic-hero.tsx`](../src/components/hero/cinematic-hero.tsx) preloads each lead figure with a `media` condition, so a device preloads only its own.
- The hero entrance is CSS, and its figures move without fading. An element that starts invisible delays the largest paint until its fade ends.

**Cumulative Layout Shift**

- Catalogue photos fill containers with a fixed aspect ratio. `next/font` self-hosts Inter and Instrument Serif and supplies size-adjusted fallbacks.

**Interaction to Next Paint**

- Filter navigation runs in `startTransition`, so the field stays responsive, and typing waits 450 ms before it searches ([`catalogue-filters.tsx`](../src/components/collection/catalogue-filters.tsx)).

**JavaScript**

- The testimonial form brings its upload and validation libraries, so it is imported when opened ([`testimonials.tsx`](../src/components/stories/testimonials.tsx)). GSAP is imported when the browser is idle, and never under reduced motion ([`scroll-reveal.tsx`](../src/components/motion/scroll-reveal.tsx)).

**Images, responses and requests**

- AVIF or WebP, a `sizes` value per layout, and a week's minimum cache time. That is safe because each upload gets a new random file name ([`next.config.ts`](../next.config.ts)).
- Listing cards carry no descriptions, options or extra photos. Changing a quantity in the bag does not refetch its pieces.

### Page speed

Measured on 30 December 2026 on a local production build (`next start`), reading
the live catalogue. Laptop with a Core i7-7820HQ and 32 GB, Chrome 159,
Lighthouse 12.8.2. Its mobile preset simulates a 4× slower CPU, 1.6 Mbps and a
150 ms round trip. Median of three runs.

| Page (mobile) | Score | LCP | TBT | CLS | Script | Images |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 75 | 4.87 s | 292 ms | 0 | 244 KB | 474 KB |
| `/collections/suits` | 85 | 4.16 s | 125 ms | 0 | 255 KB | 110 KB |
| `/collections/suits/charcoal-three-piece` | 85 | 4.12 s | 81 ms | 0 | 275 KB | 111 KB |

LCP here is a simulated figure and depends on the tool. Lighthouse 13.9.1 gave the
same homepage build 1.45 s, with one run of three at 2.9 s. The 12.8.2 figures are
used because they were repeatable and match the earlier comparison. Real-user
data has to settle the difference.

An earlier before-and-after comparison, with its method, is in
[IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md#speed). It recorded about
150 KB less script on every page tested than the version before this work.

**These results do not meet the 2.5 s mobile LCP target.** Two places to look next,
neither tested yet: about 160 KB of web fonts, which compete with the main photo,
and the collection hero's backdrop, which was the largest paint on
`/collections/suits`. There is no field data,
so INP has not been measured. Total Blocking Time is only a lab stand-in.

### Database reads at scale

Measured with [`measure.mjs`](../tests/stack/measure.mjs): 48,065 invented published
pieces in local PostgreSQL behind PostgREST, on the same laptop, through the
application's data layer with caching off. Nine runs each after one warm-up.

| Read | Median | p95 |
| --- | ---: | ---: |
| Collection, page 1 | 208 ms | 298 ms |
| Collection, page 100 | 291 ms | 488 ms |
| Collection, last page (1,170) | 276 ms | 351 ms |
| Cheapest first | 269 ms | 446 ms |
| One colour | 299 ms | 644 ms |
| One colour and a price range | 194 ms | 281 ms |
| Search in a collection | 199 ms | 388 ms |
| One piece by address | 49 ms | 77 ms |
| First sitemap file (2,500 pieces) | 349 ms | 526 ms |
| Last sitemap file | 853 ms | 1,125 ms |

- The last page costs about the same as page 100, which is the purpose of the two-step read.
- Most of a listing's time is the filter options and their counts (164 ms), which plain pages cache. PostgreSQL's own work for page 1 is an index-only scan of 0.2 ms.
- The implementation report has slower figures from an earlier run, when the laptop was busy. Absolute times depend on the machine and its load.
- This is a query test, not a load test. It covers neither simultaneous visitors nor the hosted database.

## 10. Authentication, authorisation and security

**Model.** Customers have no accounts. The owner signs in with an email and
password through Supabase Auth, and must also be listed in the `admins` table. A
valid account alone gives no access.

```mermaid
flowchart LR
  R["Request to /admin"] --> P["proxy.ts<br/>is there a session?"]
  P -->|no| L["/admin/login"]
  P -->|yes| D["requireAdmin()<br/>getUser() and is_admin()"]
  D -->|either fails| L
  D -->|both pass| OK["Page or Server Action"]
```

- **The proxy is not the gate.** [`proxy.ts`](../src/proxy.ts) refreshes the session cookie and turns signed-out visitors away early. A Server Action is a public endpoint however its page is guarded, so authorisation cannot rest on routing.
- **The gate is [`requireAdmin()`](../src/lib/admin/dal.ts).** It asks Supabase Auth to verify the user instead of trusting the cookie, then checks the role in the database. The panel layout and each admin Server Action that reads or writes data call it. If the role check errors, access is refused.
- **Database policies.** Row Level Security is on for every table. The public `anon` role has no table privileges, and signed-in users pass policies that call `is_admin()`. The publishable key alone reads no table.
- **Trade-off.** The server uses the secret key for public reads, which bypasses those policies. Keeping hidden pieces private therefore depends on the `available` filter in the data layer. The integration tests check it for listings, cards and the sitemap, and a browser test checks the page.

**Input.** Zod schemas cover sign-in, pieces, collections, settings and testimonial
submissions. Media types, tiers and garment slugs are checked against allow-lists.
Search text is reduced to letters and digits before it reaches the query. The
bag endpoint accepts only UUIDs, at most 20.

**Uploads.** Files go directly from the browser to storage through one-time signed
URLs. The server chooses the path, and buckets limit size and type. Photos are
redrawn on a canvas first, which removes embedded GPS data. That matters for
clients photographed at home. Videos are uploaded as they are.

**Testimonials** need no account, so [`submission-actions.ts`](../src/lib/stories/submission-actions.ts)
uses a hidden trap field, a minimum fill time and a limit of three an hour per
visitor. Only a salted hash of the address is stored. Media stays in a private
bucket until the owner approves it.

**Configuration.** [`.env.example`](../.env.example) lists each variable. The secret
key is read only in `server-only` modules and command-line scripts.
[`next.config.ts`](../next.config.ts) sends `nosniff`, `X-Frame-Options`, a referrer
policy and a permissions policy on every response.

**Known gaps.** The Content Security Policy restricts framing only, not scripts.
There is no second sign-in factor, and login throttling is left to Supabase. The
submission limit lets a request through if its count query fails.

## 11. Loading states and error handling

**Principle.** "Not found" must be a fact, not a side effect of a failure. If an
outage returned 404s, search engines could drop real pages.

| Situation | Behaviour |
| --- | --- |
| Database read fails | [`DataUnavailableError`](../src/lib/supabase/cached.ts) is thrown. Reads time out after 10 s |
| …on a page still in the cache | Next keeps serving the last good version. A page expired by a save just before the outage cannot be rebuilt until the database returns |
| …on a live search | 5xx with [`error.tsx`](../src/app/error.tsx): a retry button and a WhatsApp link |
| …in the root layout | [`global-error.tsx`](../src/app/global-error.tsx), which needs no data or fonts |
| …while loading the bag | 503 from the API. The page says the bag is safe on the device and offers a retry |
| …in site settings | Throws. The default WhatsApp number could send orders to one the owner has replaced |
| Piece hidden or unknown | 404 with links to collections and search |
| Piece not taking orders | Page stays up, says so, and removes the order buttons |
| Nothing matches | Offers fewer filters, or describing the piece on WhatsApp |
| Collection has no pieces | A designed empty state, kept out of the index |
| Share-image photo fails | Text-only card |
| Migration missing | The older query is used, and the gap is rechecked after five minutes |

**No `loading.tsx`, Suspense boundaries or skeletons.** This is deliberate for
listings. Streaming a fallback commits a 200 status before the page knows whether
it is a redirect or a 404, and both would then be sent as 200. Most other public pages are
static. Loading is shown where the customer acts: results dim with `aria-busy`
while filters apply, the bag announces that it is loading, and testimonial
uploads report each file. The cost is that a slow search shows no new content
until it is ready.

**Forms.** Actions return `{ error }` or `{ message }` in plain language, shown
beside the form. A pricing problem on an existing piece is reported after the rest
of the save, so photo edits are not lost.

**Limitation.** An admin save is several statements, not one transaction. If one
fails midway, earlier ones remain. Saving again completes it.

## 12. Accessibility and responsive design

- **Structure.** One `h1` and one `main` per page, labelled navigation landmarks, and lists for listings and breadcrumbs. A skip link comes first on every page.
- **Native controls.** Options are radio groups in a `fieldset`, add-ons are checkboxes, filters are `select` elements in a GET form, and the filter panel is `details`. Keyboard behaviour comes from the browser. The sewing switch is a button with `role="switch"`.
- **Focus.** The [mobile menu](../src/components/layout/mobile-menu.tsx) moves focus in, keeps Tab inside, closes on Escape and returns focus to its button. When closed it is `inert`.
- **Announcements.** Result counts, totals and form results are in live regions. Repeated controls name their piece, as in "Remove Test Suit 1".
- **Motion.** Under `prefers-reduced-motion` the scroll library is not downloaded and CSS entrances become short fades.
- **Responsive.** The hero has its own phone layout, the gallery becomes a swipe reel, and an order bar appears on phones once the main button scrolls away. Main controls are at least 44 px high.

**Tested.** [`accessibility.spec.ts`](../tests/e2e/accessibility.spec.ts) runs axe with
the WCAG 2.0 to 2.2 A and AA rules on 17 addresses at desktop and phone size.
[`mobile.spec.ts`](../tests/e2e/mobile.spec.ts) checks menu focus, and that nothing scrolls
sideways at five widths from 320 px.

**Not covered.** Automated tools find only some problems, and no one has tested the
site with a screen reader. Contrast is not checked for the header that inverts the
photo behind it, because axe cannot compute it. In the admin, only the sign-in page
is in the axe run.

## 13. Testing, deployment and production readiness

### Results

Run for this document on 30 December 2026: Windows 11, Node 24.14, pnpm 10.33.

| Check | Command | Result |
| --- | --- | --- |
| Lint | `pnpm lint` | Clean |
| Types | `pnpm typecheck` | Clean |
| Unit | `pnpm test` | 37 passed |
| Integration | `pnpm test:integration` | 13 passed |
| Browser | `pnpm test:e2e` | 73 passed, 1 skipped by design (a keyboard check that does not apply to phones) |
| Production build | `pnpm build` | Succeeded |

The browser result is from a complete run with two workers, the setting CI uses.
Two earlier runs with three workers each had one failure, in different tests, and
both tests passed in the complete run. One was timing: on a busy machine a pause while
typing passed the 450 ms search delay, which added a history step the test does not
expect. The cause of the other, an accessibility check, was not found.

### What each level is for

- **[Unit](../tests/unit)** covers the pure rules: pricing, listing addresses, cache tags, bag, structured data and sitemap splitting. They run on Node's own test runner. A small [loader](../tests/register.mjs) resolves the `@/` alias, so no test framework is added.
- **[Integration](../tests/integration/catalogue.test.ts)** runs the real migrations on PostgreSQL behind PostgREST, with the same 1,000-row cap. The TypeScript listing rules act as the reference: each filter, search and sort runs both ways and must match. It also applies the scale migration twice, and rolls it back.
- **[Browser](../tests/e2e)** drives a production build in Chrome. A [test gateway](../tests/stack/gateway.mjs) stands in for Supabase's API, sign-in and storage. It records each database read and can simulate an outage.

The gateway gives a fast, repeatable setup with no secrets, but real Supabase
Auth, Storage and Row Level Security are not exercised by the automated tests.

### CI, deployment and monitoring

- **CI.** [`ci.yml`](../.github/workflows/ci.yml) has two jobs. One runs lint, types, unit tests and a build with no environment variables. The other starts the test database and runs the integration and browser suites. **It has not run on GitHub yet**, because this branch has not been pushed.
- **Deployment.** The site is hosted on Vercel. Database migrations are applied by hand, and the scale migration has a [rollback](../supabase/rollbacks/20261230090000_catalogue_scale.sql). The release checklist is in [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md#release).
- **Environments.** `isIndexingAllowed()` closes Vercel previews to search engines automatically, and staging with `SITE_NOINDEX=1`.
- **Monitoring.** Vercel Web Analytics and Speed Insights are in the code and must be switched on in the dashboard. [`analytics.ts`](../src/lib/analytics.ts) allows a fixed list of event properties, strips query strings from page addresses and ignores the admin, so search text is never sent. Server errors go to Vercel's logs. There is no error-tracking or alerting service.

**Status.** This branch is not deployed. The live site runs earlier code.

## 14. Significant technical challenges and engineering decisions

### 1. Replacing full-catalogue reads without losing consistency

- **Problem.** Each page loaded the whole catalogue and filtered it in memory. Past 1,000 rows it would have lost pieces silently.
- **Why it mattered.** That single read was also why a page, its title and its markup agreed. Splitting it risked different prices in different places.
- **Decision.** Small bounded reads, with one shared mapping layer and one pricing module above them. PostgreSQL does the filtering.
- **Implementation.** [`data/catalogue.ts`](../src/lib/data/catalogue.ts), [`rows.ts`](../src/lib/catalogue/rows.ts) and the [scale migration](../supabase/migrations/20261230090000_catalogue_scale.sql).
- **Result.** An integration test asserts that one listing page makes one product query for 24 rows, with one photo each.
- **Trade-off.** The listing and price rules exist in SQL and TypeScript. The integration tests are what keep them equal.

### 2. Refreshing only what a save changed

- **Problem.** The first version called `revalidatePath("/", "layout")` after each save, which discarded every page to change one.
- **Why it mattered.** It was correct but wasteful, and rebuilding costs more as the catalogue grows. Narrower invalidation risks the opposite fault: a stale price somewhere unexpected.
- **Decision.** Tag reads by what they depend on, and derive the tags to expire from the state before **and** after a save.
- **Implementation.** `productChangeTags()` in [`cache-tags.ts`](../src/lib/catalogue/cache-tags.ts), called through [`refreshTags()`](../src/lib/seo/revalidate.ts).
- **Result.** In the browser test, a new price is live at the next request, and an unrelated piece needs no database read.
- **Trade-off.** Each new cached read must be tagged correctly. A missed tag is limited by the one-hour expiry.

### 3. Telling an outage from an empty catalogue

- **Problem.** Failed reads returned empty arrays. The [implementation report](IMPLEMENTATION_REPORT.md#checks) records a build of the earlier code, made while some reads were failing, that turned 36 of 42 pieces into "not found" pages and still exited successfully.
- **Why it mattered.** Such a build could be deployed, and would tell search engines that most of the catalogue had gone.
- **Decision.** Reads throw. Only an empty answer from a working database means "not found".
- **Implementation.** [`DataUnavailableError`](../src/lib/supabase/cached.ts), used by every public read.
- **Result.** A failed read now fails the build. At runtime, cached pages stay up and a live search returns 5xx.
- **Trade-off.** A brief database fault can block a deployment. That is preferable to publishing wrong pages.

### 4. Filters that can be shared but do not flood the index

- **Problem.** Filters, search, sorting and pages multiply into a very large number of addresses for the same pieces.
- **Why it mattered.** Customers need shareable views. Crawlers should not spend their time on duplicates.
- **Decision.** Keep all listing state in the URL, but allow each state exactly one spelling, and index only plain and numbered pages.
- **Implementation.** `parseCatalogueQuery()` and `catalogueQueryString()` in [`query.ts`](../src/lib/catalogue/query.ts), `resolveListing()` in [`listing.ts`](../src/lib/catalogue/listing.ts) and `listingIndexing()` in [`metadata.ts`](../src/lib/seo/metadata.ts).
- **Result.** [`seo.spec.ts`](../tests/e2e/seo.spec.ts) checks the redirects, 404s, canonicals and robots tags over HTTP.
- **Trade-off.** Listings render per request, as explained in [section 02](#02-rendering-strategy).

### 5. Releasing code and schema independently

- **Problem.** Migrations are applied by hand, so code can go live before the columns it needs.
- **Why it mattered.** A strict order means that one missed step takes the shop down.
- **Decision.** Detect a missing column or function by its database error code, and use the earlier query.
- **Implementation.** `withFallback()` and `loadLegacyPieces()` in [`data/catalogue.ts`](../src/lib/data/catalogue.ts). `rememberMissing()` avoids repeating a request that is known to fail.
- **Result.** Tests run the listings before the migration, after it and after its rollback.
- **Trade-off.** The fallback is extra code. It can be removed once every environment is migrated.

## 15. Reviewer quick-reference guide

| Engineering area | Implementation | Source code |
|---|---|---|
| Next.js rendering | Static piece pages with a bounded `generateStaticParams()`, server-rendered content and a client configurator | [`[product]/page.tsx`](../src/app/collections/%5Bslug%5D/%5Bproduct%5D/page.tsx) |
| Technical SEO | One metadata builder; structured data from the same values as the page | [`metadata.ts`](../src/lib/seo/metadata.ts), [`jsonld.tsx`](../src/lib/seo/jsonld.tsx) |
| Listing addresses | One canonical URL per filter state, with redirects and 404s | [`query.ts`](../src/lib/catalogue/query.ts), [`listing.ts`](../src/lib/catalogue/listing.ts) |
| Sitemap | Built from published data; becomes an index above 2,500 pieces | [`sitemap.ts`](../src/lib/seo/sitemap.ts), [`sitemap.xml/route.ts`](../src/app/sitemap.xml/route.ts) |
| Catalogue architecture | Bounded reads, two-step deep paging, a typed mapping layer | [`data/catalogue.ts`](../src/lib/data/catalogue.ts), [`rows.ts`](../src/lib/catalogue/rows.ts) |
| Database | Derived prices, search vectors, facets and partial indexes | [`catalogue_scale.sql`](../supabase/migrations/20261230090000_catalogue_scale.sql) |
| Cache invalidation | Tags derived from the state before and after a save | [`cache-tags.ts`](../src/lib/catalogue/cache-tags.ts), [`cached.ts`](../src/lib/supabase/cached.ts) |
| Admin SEO management | Optional fields, live previews, generated copy shared with the site | [`seo-fields.tsx`](../src/app/admin/%28panel%29/seo-fields.tsx), [`copy.ts`](../src/lib/seo/copy.ts) |
| Product configuration | Pure pricing rules, one quote for the page and the message | [`pricing.ts`](../src/lib/pricing.ts), [`product-configurator.tsx`](../src/components/product/product-configurator.tsx) |
| Authentication | Session and role verified in each admin action; database policies behind it | [`dal.ts`](../src/lib/admin/dal.ts), [`catalogue-actions.ts`](../src/app/admin/%28panel%29/catalogue-actions.ts) |
| Failure handling | An outage is never a 404 or an empty sitemap | [`cached.ts`](../src/lib/supabase/cached.ts), [`error.tsx`](../src/app/error.tsx) |
| Testing | SQL held to TypeScript rules on real PostgreSQL; cache and outage tests in a browser | [`catalogue.test.ts`](../tests/integration/catalogue.test.ts), [`state.spec.ts`](../tests/e2e/state.spec.ts) |
