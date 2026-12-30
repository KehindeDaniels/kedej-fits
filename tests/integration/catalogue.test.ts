/*
 * The catalogue against a real Postgres + PostgREST (tests/stack): the migration
 * itself, and that what the database returns is what the reference
 * implementation in src/lib says it should be.
 */
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { SCALE_MIGRATION, migration, reloadSchema, reset, rollback, sql } from "../stack/stack.mjs";
import { PORT, startGateway } from "../stack/gateway.mjs";

const BASE = `http://127.0.0.1:${PORT}`;
process.env.NEXT_PUBLIC_SUPABASE_URL = BASE;
process.env.SUPABASE_SECRET_KEY = "test-only";

const data = await import("../../src/lib/data/catalogue.ts");
const { getCurrentRateCard } = await import("../../src/lib/data/pricing.ts");
const { displayPrice } = await import("../../src/lib/data/catalogue-utils.ts");
const { resolveProductPricing, startingPrice, TIER_IDS } = await import("../../src/lib/pricing.ts");
const q = await import("../../src/lib/catalogue/query.ts");
const { DataUnavailableError, forgetMissing } = await import("../../src/lib/supabase/cached.ts");

const SUITS = "c0000000-0000-4000-8000-000000000001";
const AGBADA = "c0000000-0000-4000-8000-000000000002";
type Row = Record<string, never> & { [key: string]: any }; // eslint-disable-line @typescript-eslint/no-explicit-any
/** As JSON, so timestamps keep their full precision. */
const rows = async (query: string): Promise<Row[]> =>
  (await sql(`select coalesce(json_agg(t), '[]') as r from (${query}) t`))[0].r;

let stopGateway: () => void;
before(async () => {
  stopGateway = await startGateway();
});
after(() => stopGateway());

/** The published pieces as the reference implementation sees them. */
async function reference(collectionId?: string) {
  const rateCard = await getCurrentRateCard();
  const pieces = await rows(
    `select p.*, c.name as collection_name from products p join collections c on c.id = p.collection_id
     where available ${collectionId ? `and collection_id = '${collectionId}'` : ""}`,
  );
  return pieces.map((p) => {
    const pricing = resolveProductPricing(
      { garments: p.garments, tiers: p.tiers, addOns: p.add_ons, customPrice: p.custom_price },
      rateCard.items,
      rateCard.tiers,
    );
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      description: p.description,
      collectionName: p.collection_name,
      fabrics: p.fabrics,
      colours: p.colours,
      sizes: p.sizes,
      listPrice: displayPrice({ price: pricing ? startingPrice(pricing) : (p.price ?? undefined), pricing }),
      featured: p.featured,
      sortOrder: p.sort_order,
      createdAt: p.created_at,
      databasePrice: p.list_price ?? undefined,
    };
  });
}

describe("before the migration", () => {
  before(() => reset({ until: SCALE_MIGRATION }));

  test("listings work from the bounded in-memory path", async () => {
    const listing = await data.getListing({ collectionId: SUITS, params: { sort: "price-desc", page: "2" } });
    assert.equal(listing.total, 60);
    assert.equal(listing.pages, 3);
    assert.equal(listing.items.length, q.PAGE_SIZE);
  });

  test("and give the same answers the database gives afterwards", async () => {
    const asks = [{}, { q: "peak" }, { colour: "navy", sort: "price-asc" }, { min: "185000", size: "XXL" }];
    const ask = (params: Record<string, string>) => data.getListing({ collectionId: SUITS, params });
    const shape = (l: Awaited<ReturnType<typeof ask>>) => ({
      slugs: l.items.map((p) => p.slug),
      total: l.total,
      facets: l.facets,
    });
    const legacy = (await Promise.all(asks.map(ask))).map(shape);
    const stamps = "select id, updated_at from products order by id";
    const touched = await rows(stamps);

    // Twice: re-running it must be harmless.
    await sql(migration(SCALE_MIGRATION));
    await sql(migration(SCALE_MIGRATION));
    await reloadSchema();
    forgetMissing();
    assert.deepEqual(await rows(stamps), touched, "back-filling must not move updated_at (sitemap lastmod)");
    assert.deepEqual((await Promise.all(asks.map(ask))).map(shape), legacy);
  });

  test("the rollback removes everything it added, and the site carries on", async () => {
    await sql(rollback(SCALE_MIGRATION));
    await reloadSchema(false);
    const [left] = await sql(`select count(*)::int as n from information_schema.columns where table_name = 'products'
      and column_name in ('list_price', 'search_vector')`);
    assert.equal(left.n, 0);
    await sql("update products set name = name where slug = 'test-suit-1'; update rate_card set sort_order = sort_order");
  });
});

describe("after the migration", () => {
  before(() => reset());

  test("list_price is the price the site shows, for every kind of piece", async () => {
    for (const p of await reference()) assert.equal(p.databasePrice, p.listPrice, p.slug);
  });

  test("list_price agrees with the pricing code across garments, tiers and custom prices", async () => {
    const { items, tiers } = await getCurrentRateCard();
    const cases: { g: string[]; t: string[]; custom: number | null; price: number | null }[] = [];
    const garments = [[], ["suit"], ["kaftan-two-piece"], ["suit", "waistcoat"], ["pants", "shirt"], ["gone"], ["suit", "gone"]];
    const tierSets = [["bronze"], ["silver"], ["gold"], [...TIER_IDS], ["gold", "bronze"], []];
    const customs = [null, 0, 59999, 60000, 89999, 120000, 145000, 179999, 180000, 209999, 210000, 999999];
    for (const g of garments) for (const t of tierSets) for (const custom of customs) {
      cases.push({ g, t, custom, price: cases.length % 3 ? 77000 : null });
    }
    const arr = (v: string[]) => `array[${v.map((x) => `'${x}'`).join(",")}]::text[]`;
    const got = await sql(
      cases
        .map((c, i) => `select ${i} as i, product_list_price(${arr(c.g)}, ${arr(c.t)}, ${c.custom ?? "null"}, ${c.price ?? "null"}) as price`)
        .join(" union all ") + " order by i",
    );
    cases.forEach((c, i) => {
      const pricing = resolveProductPricing({ garments: c.g, tiers: c.t, addOns: [], customPrice: c.custom }, items, tiers);
      const want = displayPrice({ price: pricing ? undefined : (c.price ?? undefined), pricing });
      assert.equal(got[i].price ?? undefined, want, JSON.stringify(c));
    });
    assert.equal(got.length, 504);
  });

  test("a rate-card change reprices the pieces that use it", async () => {
    await sql("update rate_card set full_silver = 185000, sewing_gold = null where slug in ('suit', 'kaftan-three-piece')");
    for (const p of await reference()) assert.equal(p.databasePrice, p.listPrice, p.slug);
    await sql("update rate_card set full_silver = 180000 where slug = 'suit'");
    for (const p of await reference()) assert.equal(p.databasePrice, p.listPrice, p.slug);
  });

  test("every filter, search and sort returns what the reference implementation does", async () => {
    const asks: Record<string, string>[] = [
      {}, { page: "2" }, { page: "3" }, { sort: "newest" }, { sort: "price-asc" }, { sort: "price-desc", page: "3" },
      { q: "suit" }, { q: "PEAK lapel" }, { q: "ital" }, { q: "suit 1" }, { q: "nothing-like-it" }, { q: "o'brien & (x|y):*" },
      { fabric: "Linen" }, { fabric: "italian wool", colour: "Navy" }, { size: "XXL", sort: "newest" },
      { min: "185000" }, { max: "150000", sort: "price-desc" }, { min: "120000", max: "190000", colour: "Black", sort: "price-asc" },
    ];
    for (const collectionId of [SUITS, AGBADA, undefined]) {
      const pieces = await reference(collectionId);
      await Promise.all(
        asks.map(async (params) => {
          const listing = await data.getListing({ collectionId, params });
          const want = q.applyCatalogueQuery(pieces, listing.query);
          const from = (listing.query.page - 1) * q.PAGE_SIZE;
          const label = `${collectionId ?? "all"} ${JSON.stringify(params)}`;
          assert.deepEqual(
            listing.items.map((p) => p.slug),
            want.slice(from, from + q.PAGE_SIZE).map((p) => p.slug),
            label,
          );
          // Past the end there is nothing to count: the page is a 404 (lib/catalogue/listing.ts).
          if (want.length > 0 && from >= want.length) assert.ok(listing.query.page > listing.pages, label);
          else assert.equal(listing.total, want.length, label);
          assert.deepEqual(listing.facets, q.usefulFacets(q.computeFacets(pieces)), label);
        }),
      );
    }
  });

  test("renaming a collection re-indexes its pieces for search", async () => {
    await sql(`update collections set name = 'Robes' where id = '${AGBADA}'`);
    const listing = await data.getListing({ params: { q: "robes" } });
    assert.equal(listing.total, 3);
    await sql(`update collections set name = 'Agbada' where id = '${AGBADA}'`);
  });

  test("one listing page asks for one page of rows, one photo each", async () => {
    await fetch(`${BASE}/__test/clear`, { method: "POST" });
    const listing = await data.getListing({ collectionId: SUITS });
    const asked: string[] = await (await fetch(`${BASE}/__test/requests`)).json();
    assert.ok(listing.items.every((p) => p.media.length === 1));
    const products = asked.filter((r) => r.includes("/products?"));
    assert.equal(products.length, 1, asked.join("\n"));
    assert.match(products[0], /limit=24/);
    assert.ok(asked.length <= 4, asked.join("\n"));
  });

  test("a hidden piece is in no listing, card or sitemap, and is reported as unavailable", async () => {
    assert.equal((await data.getProductBySlug("hidden-agbada"))?.available, false);
    assert.equal((await data.getListing({ params: { q: "hidden" } })).total, 0);
    assert.deepEqual(await data.getProductCardsByIds(["b0000000-0000-4000-8000-000000000004"]), []);
    const sitemap = await data.getSitemapBatch(0, 2500);
    assert.equal(sitemap.length, 65);
    assert.ok(!sitemap.some((p) => p.path.includes("hidden")));
  });

  test("old addresses resolve to the current one; unknown ones to nothing", async () => {
    assert.equal((await data.findMovedProduct("grey-agbada"))?.slug, "slate-grand-agbada");
    assert.equal((await data.findMovedCollection("formal-suits"))?.slug, "suits");
    assert.equal(await data.findMovedProduct("never-existed"), undefined);
    assert.equal(await data.getProductBySlug("Not A Slug"), undefined);
  });

  test("related pieces are published, from the same collection, and never the piece itself", async () => {
    const id = "b0000000-0000-4000-8000-000000000001";
    const related = await data.getRelatedProducts({ id, collectionId: AGBADA });
    assert.deepEqual(related.map((p) => p.slug), ["enquiry-agbada", "paused-agbada"]);
  });

  test("an outage throws instead of looking like an empty catalogue", async () => {
    await fetch(`${BASE}/__test/outage?on=1`, { method: "POST" });
    try {
      await assert.rejects(data.getListing({ collectionId: SUITS }), DataUnavailableError);
      await assert.rejects(data.getProductBySlug("test-suit-1"), DataUnavailableError);
      await assert.rejects(data.getSitemapBatch(0, 10), DataUnavailableError);
    } finally {
      await fetch(`${BASE}/__test/outage`, { method: "POST" });
    }
  });
});
