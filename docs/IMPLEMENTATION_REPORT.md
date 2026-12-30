# Implementation report

The storefront, SEO and scale upgrade on branch `feat/production-storefront`,
30 December 2026. It starts from `master` at `97794f5`.

**Nothing has been pushed or deployed, and no migration has been applied to the
real database.** The live site still runs the earlier code. Every result below
was measured on one laptop, against a local build.

## Status

### Completed

| Area | Outcome |
| --- | --- |
| Bounded reads | Every public read asks for only the rows it shows. The old loader read the whole catalogue for every page. |
| Search, filters, sorting, pages | On `/collections/[slug]` and `/search`, done in Postgres, with one canonical address per view. Search and pages work without JavaScript. |
| Refresh after a save | Expires only the tags a save affects. Checked in a browser test: a changed price shows at the next visit while other pieces stay cached. |
| Outages | A failed read is an error, never a "not found" or an empty sitemap. |
| SEO | Canonicals, robots rules, 308 redirects, real 404s, a sitemap that splits itself, structured data that matches the page, one `h1` per page. |
| Order summary | The configurator names the actual piece; before, Slate Grand Agbada read "Three-piece kaftan". The WhatsApp message carries the same lines. |
| Bag | Several pieces in one WhatsApp message, priced fresh from the server. No checkout. |
| Accessibility | Contrast, headings, landmarks, labels, keyboard use of the menu, skip link, 320 px layout. |
| Page weight | About 150 KB less script on every page measured. Homepage images halved. The testimonial form loads only when opened. |
| Analytics code | Vercel Web Analytics and Speed Insights, with a fixed list of harmless properties. Search text and admin pages are never sent. |
| Tests and CI | 37 unit, 13 integration and 74 browser tests, and a CI workflow. |

### Partially complete

| Item | What is missing |
| --- | --- |
| Speed on mobile | See [Speed](#speed). No page reaches the 2.5 s LCP target in the simulated slow-phone test. |
| Real-visitor numbers | There are none, including INP. They start once Speed Insights is on and the site is deployed. |
| 50,000 pieces | Measured locally at 48,065 published pieces. Not measured on the hosted database. |
| CI | Every step was run locally. The workflow itself has not run, because nothing has been pushed. |
| Accessibility | Automated checks and keyboard tests only. No one has tested it with a screen reader. |

### Blocked: needs the owner

| Item | Why |
| --- | --- |
| Deploying | Needs permission to push and release. |
| Two migrations on the live database | Production writes were out of scope. |
| Custom domain | On the day of testing `kedejfits.com` did not resolve. |
| Search Console, analytics switches | Need the owner's accounts. |
| Two missing photos | `brocade-agbada/garment.webp` and `charcoal-three-piece/garment.webp` are listed in the catalogue but absent from storage. Upload them again in the admin. |

### Deferred, on purpose

| Item | Reason |
| --- | --- |
| Cursor paging | Numbered pages are linkable and crawlable. Deep pages read their ids from an index first, so page 1,170 costs about the same as page 1. |
| Fuzzy search, external search engine | Prefix search in Postgres answers in about a third of a second at 48,000 pieces. Spelling correction isn't worth another service yet. |
| Payment | Not how the business sells. |
| Static collection pages | They were static. Next's client router then showed stale pieces after filtering and going Back, so there is one server-rendered route. It costs about 50 ms per request. |
| GA4 | Optional in the brief, and not asked for. |

## Checks

| Command | Result |
| --- | --- |
| `pnpm lint`, `pnpm typecheck` | Clean |
| `pnpm test` | 37 passed |
| `pnpm test:integration` | 13 passed |
| `pnpm test:e2e` | 73 passed, 1 skipped (a keyboard check that has no meaning on a phone) |
| `pnpm build` | Passes with the test database, with the live database (read only) and with no database |

The browser tests include an automated WCAG A/AA check of 17 pages at desktop
and phone size, with no detectable problems. The one exclusion is the contrast
of the header that blends into the photo behind it, which the tool can't judge.

On `master` before the work, install, lint, typecheck, tests and build also
passed. But one of those builds, made while some database reads were failing,
**baked 36 of 42 real piece pages as "not found" and still exited
successfully**. The four live pieces checked were not affected. The same
situation now fails the build.

## Speed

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

## Scale

48,065 published pieces in a local Postgres 16 with PostgREST (Docker, 1,000-row
cap as on Supabase), read through the site's own data layer with caching off.
Nine runs each, on a laptop that was busy with other work.

| Read | First version, median | Final, median | Final, p95 |
| --- | ---: | ---: | ---: |
| Page 1 | 1,008 ms | 537 ms | 746 ms |
| Page 100 | 973 ms | 455 ms | 1,070 ms |
| Last page (1,170) | 2,710 ms | 552 ms | 1,389 ms |
| Cheapest first | 844 ms | 341 ms | 447 ms |
| One colour | 1,064 ms | 444 ms | 467 ms |
| Colour and price | | 396 ms | 428 ms |
| Search | | 336 ms | 401 ms |
| One piece | | 95 ms | 179 ms |
| First sitemap file | | 521 ms | 668 ms |
| Last sitemap file | | 1,980 ms | 5,384 ms |

"First version" is an earlier state of this branch, not the original site. The
original could not be compared: it read everything in one request, and at this
size the 1,000-row cap would have silently cut the catalogue short.

Most of the time is the filter choices with their counts (450 ms), which are
cached for plain pages. Postgres itself takes 0.24 ms for page 1 and 31 ms for
the last page.

## Migrations

Two are missing from the live database. The admin's custom prices need the
first; database filtering and listings over 1,000 pieces need the second.

1. Back up the database.
2. In the Supabase SQL editor run
   `supabase/migrations/20261117090000_custom_price.sql`, then
   `supabase/migrations/20261230090000_catalogue_scale.sql`. The second is safe
   to run twice. It holds its locks until it finishes: 52 s with 50,000 pieces
   in the test, far less with 42.
3. The site notices within five minutes. Listings look the same, and filters
   now run in the database.

**Undo:** run `supabase/rollbacks/20261230090000_catalogue_scale.sql`. The site
goes back to the bounded in-memory listing. Both directions are tested.
The custom price migration has no rollback file; it only adds a column.

## Release

1. Review the branch, push it, open a pull request and let CI run.
2. Vercel builds a preview, which is `noindex` by itself. Check a collection, a
   filter, a piece and the bag there.
3. Apply the migrations, before or after the release; both orders work.
4. Set `NEXT_PUBLIC_SITE_URL=https://kedej-fits.vercel.app` for Production.
5. Merge. Then open the homepage, a piece, `/sitemap.xml` and `/robots.txt`.
6. In Vercel, turn on **Web Analytics** and **Speed Insights**. Data starts from
   that day.
7. Search Console and the custom domain:
   [seo-architecture.md](seo-architecture.md#search-console).

**Undo a release:** Vercel → Deployments → the previous one → Instant Rollback.

**Watching it:** Vercel → Logs. Failed reads are logged as `[data] … unavailable`
and an oversized listing without the migration as `[catalogue] listing
truncated`. Neither includes customer data.

## Security review

Reading only; no changes were needed except where noted.

- Every admin action checks the session with Supabase Auth and the admin role on the server. The admin is also `noindex`, but that is not what protects it.
- The secret key is used only in server code. Tables are closed to the public key.
- Uploads are limited by type and size, go to a private bucket through one-time links, and are public only after approval.
- Story submissions have a hidden trap field, a minimum fill time and a limit of three an hour per hashed address. If the count itself fails, the limit lets the submission through.
- New: security headers on every response, and the framework no longer announces itself.

## Known oddities

- The first response of a 308 redirect repeats its `Location` header. Next.js does this; both values are the same and browsers follow it.
- `src/components/hero/hero-desktop.tsx` and `section-placeholder.tsx` look unused. They were there before and were left alone.
- The figures in the hero now slide in without fading, so they appear as soon as they load. Everything else about the entrance is unchanged.

## Next

1. The release above.
2. After about 28 days, compare LCP, INP and CLS from real visitors with the targets.
3. If mobile LCP is still high, look first at the three preloaded fonts (79 KB) that
   compete with the main photo, and the 47 KB scroll-motion library on the homepage.

## Where to look in the code

At commit `ef124c9`:

| | |
| --- | --- |
| Bounded reads, and paging deep without a scan | `src/lib/data/catalogue.ts` |
| One address per view | `src/lib/catalogue/query.ts` |
| What a save refreshes | `src/lib/catalogue/cache-tags.ts` |
| Filtering, search and prices in Postgres | `supabase/migrations/20261230090000_catalogue_scale.sql` |
| SQL held to the TypeScript rules | `tests/integration/catalogue.test.ts` |
