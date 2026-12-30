/*
 * How catalogue reads behave as the catalogue grows. Test database only.
 *   node tests/stack/stack.mjs reset 50000
 *   node --import ./tests/register.mjs tests/stack/measure.mjs
 * Prints a table of latencies (through the app's own data layer, uncached) and
 * the plan Postgres chose for the reads that matter.
 */
import { PORT, startGateway } from "./gateway.mjs";
import { sql } from "./stack.mjs";

process.env.NEXT_PUBLIC_SUPABASE_URL = `http://127.0.0.1:${PORT}`;
process.env.SUPABASE_SECRET_KEY = "test-only";
const data = await import("../../src/lib/data/catalogue.ts");

const RUNS = 9;
const SUITS = "c0000000-0000-4000-8000-000000000001";
const stop = await startGateway();

const [{ n: published }] = await sql("select count(*)::int as n from products where available");
const last = (await data.getListing({ collectionId: SUITS })).pages;
const listing = (params, collectionId = SUITS) => () => data.getListing({ collectionId, params });

const CASES = {
  "Filter choices and counts (part of every row marked *)": async () =>
    (await fetch(`http://127.0.0.1:${PORT}/rest/v1/rpc/catalogue_facets?p_collection=${SUITS}`)).json(),
  "Collection, page 1 *": listing({}),
  "Collection, page 100 *": listing({ page: "100" }),
  [`Collection, last page (${last}) *`]: listing({ page: String(last) }),
  "Collection, price ascending *": listing({ sort: "price-asc" }),
  "Collection, one colour *": listing({ colour: "Navy" }),
  "Collection, colour + price range *": listing({ colour: "Navy", min: "150000", max: "200000" }),
  "Collection, search 'midnight' *": listing({ q: "midnight" }),
  "All pieces, search 'midnight atelier' *": listing({ q: "midnight atelier" }, null),
  "One piece by address": () => data.getProductBySlug("scale-777"),
  "Related pieces": () => data.getRelatedProducts({ id: "x", collectionId: SUITS }),
  "Sitemap file, first (2,500 pieces)": () => data.getSitemapBatch(0, 2500),
  "Sitemap file, last (2,500 pieces)": () =>
    data.getSitemapBatch(Math.floor((published - 1) / 2500) * 2500, 2500),
};

console.log(`${published.toLocaleString("en")} published pieces, ${RUNS} runs each after one warm-up\n`);
console.log("| Read | median ms | p95 ms |\n| --- | ---: | ---: |");
for (const [name, run] of Object.entries(CASES)) {
  await run();
  const times = [];
  for (let i = 0; i < RUNS; i++) {
    const start = performance.now();
    await run();
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  const at = (q) => Math.round(times[Math.min(RUNS - 1, Math.floor(RUNS * q))]);
  console.log(`| ${name} | ${at(0.5)} | ${at(0.95)} |`);
}

const from = "from products where available";
const PLANS = {
  "page 1": `select id ${from} and collection_id = '${SUITS}' order by featured desc, sort_order, created_at desc, id limit 24`,
  "last page": `select id ${from} and collection_id = '${SUITS}' order by featured desc, sort_order, created_at desc, id limit 24 offset ${(last - 1) * 24}`,
  "price order": `select id ${from} and collection_id = '${SUITS}' order by list_price, id limit 24`,
  search: `select id ${from} and search_vector @@ to_tsquery('simple', 'midnight:* & atelier:*') order by featured desc, sort_order, created_at desc, id limit 24`,
  facets: `select catalogue_facets('${SUITS}')`,
};
console.log("");
for (const [name, query] of Object.entries(PLANS)) {
  const lines = (await sql(`explain (analyze, buffers, costs off) ${query}`)).map((r) => r["QUERY PLAN"]);
  const scan = lines.find((l) => /Scan|Result/.test(l) && !/Subquery/.test(l))?.replace(/^[\s>-]+/, "");
  console.log(`${name}: ${scan?.trim()} | ${lines.find((l) => l.startsWith("Execution"))}`);
}
stop();
