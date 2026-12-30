# Engineering evidence: KEDEJ FITS storefront

What was changed on this storefront, how it was checked, and what isn't proven.
Measured on 30 December 2026 on one Windows 11 laptop against local production
builds. Nothing here comes from real visitors.

**Deployed: no.** The work is on the local branch `feat/production-storefront`.
<https://kedej-fits.vercel.app> still serves the earlier version.

## Role and scope

> **To be confirmed by the owner before this is shared.** State who did what,
> and with which tools. Describe your own part accurately: the original site, the brief, the decisions, the review.

- A bespoke menswear catalogue with WhatsApp ordering and an owner's admin
- Next.js 16.3.5 (App Router), React 19.2.8, TypeScript, Tailwind CSS 4, Supabase, pnpm 10
- 42 real pieces today. The scale figures use invented pieces in a test database

## The challenge: stop loading the catalogue without letting pages disagree

**Before.** Every request that showed a product loaded every product, with its
photos, SEO fields and prices, and filtered them in memory. With 42 pieces that
works. It fails quietly later: Supabase cuts any response at 1,000 rows, so
piece 1,001 would vanish from the site without an error. It also hid outages. A
failed read looked like an empty catalogue, so a piece became a "not found"
page. One build of the original code did this for 36 of 42 pieces and still
reported success.

**The difficulty.** A page, its title, its structured data and the sitemap were
consistent *because* they shared one big read. Splitting it risks a page saying
one price and its markup another.

**After.**

- Small typed reads, each with a hard limit. React's `cache()` shares one read between a page, its metadata and its structured data in a single render.
- Reads are cached across requests with tags for what they depend on. An admin save expires those tags, and with them the pages, share images and sitemap built from them.
- Filtering, search, price order and counts run in Postgres. The displayed price is stored for sorting only, and kept current by triggers.
- The rules exist once in TypeScript. Integration tests run every filter, search and sort both ways, on a real Postgres, and require the same answers.
- A failed read throws. "Not found" is only ever a real answer.

```mermaid
flowchart TB
  subgraph Before
    A1[Any page] --> A2["Load every collection,<br/>product, photo, price"] --> A3[Filter in memory]
    A4[Any save] --> A5[Refresh the whole site]
  end
  subgraph After
    B1[A page] --> B2["Reads for that page only,<br/>limited, tagged"] --> B3[(Postgres filters,<br/>sorts and pages)]
    B4[A save] --> B5[Expire the tags it touched]
  end
```

**Verified.** A listing asks for one page of rows with one photo each. In the
browser, a changed price appears at the next visit while another piece's page
is still served from cache. With the database switched off, pages that were
built stay up and a live search answers with an error, not an empty result.

## Scale

48,065 published pieces, local Postgres 16 and PostgREST in Docker, 1,000-row
cap on. Through the site's data layer, uncached, nine runs each.

| Read | Median | p95 |
| --- | ---: | ---: |
| Page 1 of a collection | 537 ms | 746 ms |
| Page 1,170 (the last) | 552 ms | 1,389 ms |
| Cheapest first | 341 ms | 447 ms |
| Colour and price filter | 396 ms | 428 ms |
| Search | 336 ms | 401 ms |
| One piece | 95 ms | 179 ms |

The last page took 2,710 ms in the first version. Reading only ids from the
index and then the 24 cards brought it level with page 1. Postgres plans: page
1 is an index-only scan in 0.24 ms; the last page takes 31 ms.

This shows the design holds at that size on this machine. It doesn't show
hosted latency or behaviour under many simultaneous visitors.

## Page speed

**No page reaches the 2.5 s mobile LCP target in this test.** Pages are much
lighter and the homepage responds sooner, but on mobile LCP improved only a
little outside the homepage. On desktop the homepage improved and a piece page
did not.

Lighthouse 12.8.2, performance only, before and after runs taken in turns.
Median of three runs after one discarded. "Mobile" simulates a slow phone
(4× slower CPU, 1.6 Mbps, 150 ms round trip). Both builds ran on the same
laptop (Core i7-7820HQ, 32 GB, Chrome 159) against the same live catalogue, read only.

| Page | | Score | LCP | TBT | CLS | Script | Images | Requests |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home, mobile | before | 58 | 5.77 s | 864 ms | 0 | 393 KB | 969 KB | 57 |
| | after | 69 | 4.84 s | 478 ms | 0 | 244 KB | 474 KB | 61 |
| Collections, mobile | before | 83 | 4.61 s | 66 ms | 0 | 411 KB | 356 KB | 53 |
| | after | 86 | 4.02 s | 127 ms | 0 | 244 KB | 203 KB | 54 |
| Suits, mobile | before | 82 | 4.41 s | 157 ms | 0 | 417 KB | 175 KB | 51 |
| | after | 85 | 4.11 s | 135 ms | 0 | 255 KB | 110 KB | 46 |
| A piece, mobile | before | 83 | 4.32 s | 149 ms | 0 | 426 KB | 193 KB | 43 |
| | after | 84 | 4.16 s | 145 ms | 0 | 275 KB | 109 KB | 45 |
| Home, desktop | before | 98 | 1.10 s | 33 ms | 0 | 428 KB | 1,449 KB | 72 |
| | after | 99 | 0.89 s | 3 ms | 0 | 271 KB | 656 KB | 75 |
| A piece, desktop | before | 99 | 0.94 s | 0 ms | 0 | 437 KB | 399 KB | 57 |
| | after | 99 | 1.01 s | 1 ms | 0 | 285 KB | 228 KB | 59 |

The byte counts repeat exactly between runs. The times don't: an earlier round,
before the last small change, had the mobile homepage at 5.74 s before and
4.16 s after. TBT is a lab stand-in, not INP. Lighthouse's own SEO and
accessibility scores were not recorded, because those runs hung on this laptop;
the browser tests check both areas directly instead.

## SEO

Checked over HTTP by `tests/e2e/seo.spec.ts`, against a production build.

| Requirement | Example | Result |
| --- | --- | --- |
| One canonical per indexable page | `/collections/suits` | its own address |
| Numbered pages stand alone | `/collections/suits?page=2` | indexable, canonical to itself |
| Filters stay out of the index | `/collections/suits?colour=Navy` | `noindex, follow` |
| One spelling per view | `?colour=navy`, `?page=1` | 308 to the canonical one |
| Renamed or moved pieces | an old address | 308 to the current one |
| Missing pages | `/collections/suits?page=99` | 404 and `noindex` |
| Sitemap | `/sitemap.xml` | only indexable pages, dates from the data |
| Structured data | a piece page | same name, price and availability as the page |
| Private pages | `/admin` | sign-in, plus `noindex` |

Structured data has no ratings, stock or SKUs, because the business has none to
state. Whether Google indexes or ranks any page is unknown until Search Console
is connected.

## Rendering

| Route | Build output |
| --- | --- |
| Home, collections index, pricing, about, bespoke, contact, testimonials, bag | Static, 1 h revalidate |
| Pieces | Static: 42 built ahead (limit 200), others on first visit |
| Collection listings, search | Dynamic, from cached data where it can be |
| Sitemap | Static, refreshed by tag |
| Admin, bag API | Dynamic |

## Tests

| Suite | Result |
| --- | --- |
| Unit | 37 passed |
| Integration, on real Postgres | 13 passed |
| Browser, Chrome desktop and phone size | 73 passed, 1 skipped (a keyboard check that has no meaning on a phone) |
| Automated WCAG A/AA, 17 pages × 2 sizes | no detectable problems |

The browser tests found real defects that were then fixed: stale results after
filtering and going Back, text below AA contrast, a missing `h1`, duplicate ids.

## Trade-offs

| Choice | Cost |
| --- | --- |
| Collection listings became dynamic, so filters and Back always agree with the address | About 61 ms to first byte on localhost, from 9 ms static |
| Numbered pages rather than cursors, so each page has a link | Needed the two-step read for deep pages |
| Stored price for sorting | Triggers to maintain, and a test that holds them to the pricing code |
| Hero figures no longer fade in | A slightly plainer entrance, for an earlier largest paint |
| Bag instead of checkout | An order started isn't an order paid, and is never reported as one |

## Known gaps

- No field data. INP in particular has not been measured.
- Mobile LCP in the lab is 4.0 to 4.8 s, above the 2.5 s target, on every page measured.
- The CI workflow has not run on GitHub yet.
- Two database migrations are waiting to be applied to the live project.
- No screen-reader testing.
- One machine, small samples. Treat small differences as noise.

## Commits and files

From `97794f5` to `ef124c9`. Full list: `git diff --stat 97794f5 ef124c9`.

| Commit | |
| --- | --- |
| `c5dcfc9` | wip: checkpoint of bounded catalogue reads, listing UI, sitemap and test stack |
| `1508ba8` | test: verify catalogue SQL against the reference rules on a real database |
| `0baf946` | perf: read listing facets and deep pages without scanning the catalogue |
| `26c2e9e` | feat: WhatsApp bag, private analytics, error pages, accessible landmarks, hero motion without script |
| `31bfb6b` | test: browser and accessibility tests; one server-rendered route per listing |
| `9d37c00` | test: outage and admin freshness in the browser |
| `a825ed7` | perf: don't ask an unmigrated database for the missing parts on every request |
| `b74493e` | perf: start the hero's lead figure early and paint it at once |
| `735c287` | feat: count how listings are narrowed, without what was typed |
| `488287a` | ci: lint, types, unit, integration, build and browser tests |
| `d993784` | docs: README and SEO architecture match the site |
| `fc066f8` | perf: load the testimonial form, and its libraries, when it is opened |
| `ef124c9` | perf: fetch each page's main photo first, and only on that page |

Start with `src/lib/data/catalogue.ts`, `src/lib/catalogue/`,
`supabase/migrations/20261230090000_catalogue_scale.sql` and
`tests/integration/catalogue.test.ts`. Release steps are in
[IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md#release).
