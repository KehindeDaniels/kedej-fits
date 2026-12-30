/*
 * The test database.
 *   node tests/stack/stack.mjs up              start it, migrated, with the fixtures
 *   node tests/stack/stack.mjs reset [pieces]  rebuild it, plus that many invented pieces
 *   node tests/stack/stack.mjs down            remove it
 */
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import pg from "pg";

const dir = new URL("./", import.meta.url);
const root = new URL("../../", import.meta.url);
const compose = ["compose", "-f", "tests/stack/compose.yml"];

function docker(args, input) {
  const run = spawnSync("docker", [...compose, ...args], { cwd: root, input, encoding: "utf8" });
  if (run.status !== 0) throw new Error(run.stderr || run.error?.message);
  return run.stdout;
}

/** Runs SQL as the database owner; any error throws. Returns the last statement's rows. */
export async function sql(text) {
  const client = new pg.Client({ host: "127.0.0.1", port: 54392, user: "postgres", database: "postgres" });
  await client.connect();
  try {
    const result = await client.query(text);
    return (Array.isArray(result) ? result.at(-1) : result).rows;
  } finally {
    await client.end();
  }
}

const read = (path, base = dir) => readFileSync(new URL(path, base), "utf8");
export const MIGRATIONS = readdirSync(new URL("supabase/migrations/", root)).sort();
export const migration = (name) => read(`supabase/migrations/${name}`, root);
export const rollback = (name) => read(`supabase/rollbacks/${name}`, root);
export const SCALE_MIGRATION = MIGRATIONS.find((m) => m.endsWith("_catalogue_scale.sql"));

/** PostgREST re-reads the schema in the background; wait until it has. */
async function restReady(path) {
  for (let i = 0; i < 100; i++) {
    const res = await fetch(`http://127.0.0.1:54390${path}`).catch(() => null);
    if (res?.ok) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("The test database's API didn't come up.");
}

export async function reset({ pieces = 0, until } = {}) {
  const migrations = MIGRATIONS.filter((name) => !until || name < until).map(migration);
  for (const step of [read("bootstrap.sql"), ...migrations, read("fixtures.sql")]) await sql(step);
  if (pieces > 0) await sql(read("scale.sql").replaceAll(":pieces", String(Math.floor(pieces))));
  await sql("vacuum analyze");
  await reloadSchema(!until);
}

export async function reloadSchema(migrated = true) {
  await sql("notify pgrst, 'reload schema'");
  await restReady(migrated ? "/rpc/catalogue_facets" : "/products?limit=1");
}

export async function up(options) {
  docker(["up", "-d", "--wait", "db"]);
  docker(["up", "-d", "rest"]);
  await reset(options);
}

export const down = () => docker(["down", "-v"]);

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [command, pieces] = process.argv.slice(2);
  if (command === "up") await up({ pieces: Number(pieces) || 0 });
  else if (command === "reset") await reset({ pieces: Number(pieces) || 0 });
  else if (command === "down") down();
  else throw new Error("Use: up | reset [pieces] | down");
}
