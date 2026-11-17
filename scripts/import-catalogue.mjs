// Imports the catalogue from a folder of photos — the launch path: the owner
// sends one folder per piece (Google Drive, a WhatsApp album saved to disk…),
// and this puts every piece on the site in one go.
//
//   node --env-file=.env.local scripts/import-catalogue.mjs <folder>            # preview only
//   node --env-file=.env.local scripts/import-catalogue.mjs <folder> --apply    # do it
//
// Options (with --apply):
//   --update           pieces that already exist (same name) get the folder's
//                      details and photos; without it they are left untouched
//   --remove-missing   delete every piece that is NOT in the folder — use once,
//                      at launch, to clear out test pieces (the preview lists
//                      exactly what would go)
//
// See docs/catalogue-import.md for the folder layout. In short:
//
//   <folder>/
//     Agbada/                                 ← collection, by name
//       cover.jpg                             ← optional collection cover photo
//       Royal Blue Aso-Oke - Silver/          ← "Name - Tier" (or "Name - What it is - Tier")
//         1.jpg  2.jpg  3.jpg                 ← photos, in name order; the first is the main one
//         about.txt                           ← optional: description, plus optional
//                                               "colour: …" / "featured: yes" lines at the top
//
// Prices are never typed in: each piece's tier and garment link it to the rate
// card. Fabrics, colours and add-ons come from src/lib/admin/catalogue-defaults.json,
// the same defaults Quick add in the admin uses.

import { randomUUID } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { basename, extname, join, resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import defaults from "../src/lib/admin/catalogue-defaults.json" with { type: "json" };

// ─── Arguments ───────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const root = args.find((a) => !a.startsWith("--"));
const APPLY = flags.has("--apply");
const UPDATE = flags.has("--update");
const REMOVE_MISSING = flags.has("--remove-missing");
const unknown = [...flags].filter((f) => !["--apply", "--update", "--remove-missing"].includes(f));

if (!root || unknown.length) {
  console.error(
    `${unknown.length ? `Unknown option ${unknown.join(", ")}\n\n` : ""}` +
      "Usage: node --env-file=.env.local scripts/import-catalogue.mjs <folder> [--apply] [--update] [--remove-missing]",
  );
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (see .env.example).");
  process.exit(1);
}
const supabase = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

// ─── Helpers ─────────────────────────────────────────────────────────────────

const PHOTO_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const TIERS = ["bronze", "silver", "gold"];
const naturally = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Same rules as slugify() in src/lib/data/catalogue-utils.ts. */
const slugify = (text) =>
  text
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const naira = (n) => (n == null ? "—" : `₦${n.toLocaleString("en-NG")}`);

function must({ data, error }, what) {
  if (error) throw new Error(`${what}: ${error.message}`);
  return data;
}

async function dirs(path) {
  return (await readdir(path, { withFileTypes: true }))
    .filter((d) => d.isDirectory() && !d.name.startsWith("."))
    .map((d) => d.name)
    .sort(naturally);
}

async function files(path) {
  return (await readdir(path, { withFileTypes: true }))
    .filter((d) => d.isFile() && !d.name.startsWith("."))
    .map((d) => d.name)
    .sort(naturally);
}

/** Matches "agbada", "three-piece suit"… to an outfit from the shared defaults. */
function findOutfit(text) {
  const t = norm(text);
  return defaults.outfits.find((o) => o.aliases.some((a) => norm(a) === t) || norm(o.label) === t);
}

/** "Royal Blue Aso-Oke - Agbada - Silver" → name, outfit text, tier. */
function parseFolderName(folder) {
  const parts = folder.split(/\s+[-–—|]\s+/).map((p) => p.trim()).filter(Boolean);
  const last = parts.at(-1)?.toLowerCase();
  const tier = parts.length > 1 && TIERS.includes(last) ? last : undefined;
  // The last part is where the tier goes — if it isn't one, say so, rather
  // than reading it as the garment.
  const notATier = !tier && parts.length > 1 && !findOutfit(parts.at(-1)) ? parts.pop() : undefined;
  if (tier) parts.pop();
  const name = parts.shift() ?? folder;
  return { name, outfitText: parts.join(" "), tier, notATier };
}

/** about.txt: optional "key: value" lines, then the description. */
function parseAbout(text) {
  const meta = {};
  const lines = text.replace(/\r/g, "").split("\n");
  while (lines.length) {
    const m = lines[0].match(/^\s*(colou?r|featured|tier|what it is|made of|name)\s*:\s*(.*)$/i);
    if (!m) break;
    meta[m[1].toLowerCase().replace("color", "colour")] = m[2].trim();
    lines.shift();
  }
  return { meta, description: lines.join("\n").trim().slice(0, 2000) };
}

/** Same preparation as the admin upload: rotated, ≤2400px, WebP. */
async function preparePhoto(file) {
  const image = sharp(await readFile(file), { failOn: "error" }).rotate();
  const { isOpaque } = await image.stats();
  const { data, info } = await image
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, cutout: !isOpaque };
}

async function uploadPhoto(file, folder) {
  const photo = await preparePhoto(file);
  const path = `${folder}/${randomUUID()}.webp`;
  for (let attempt = 1; ; attempt++) {
    const { error } = await supabase.storage
      .from("catalogue")
      .upload(path, photo.data, { contentType: "image/webp", upsert: false });
    if (!error) return { ...photo, path };
    if (attempt >= 4) throw new Error(`Upload ${basename(file)}: ${error.message}`);
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
}

const removeFiles = async (paths) => {
  const list = paths.filter(Boolean);
  if (list.length) await supabase.storage.from("catalogue").remove(list);
};

// ─── Read the folder ─────────────────────────────────────────────────────────

const rootPath = resolve(root);
if (!(await stat(rootPath).catch(() => null))?.isDirectory()) {
  console.error(`Not a folder: ${rootPath}`);
  process.exit(1);
}

const [collections, rateCard, existingProducts] = await Promise.all([
  supabase.from("collections").select("id, slug, name, hero_image_path").then((r) => must(r, "Load collections")),
  supabase.from("rate_card").select("*").then((r) => must(r, "Load rate card — apply the pricing migration first")),
  supabase.from("products").select("id, slug, name, collection_id").then((r) => must(r, "Load products")),
]);
const rateBySlug = new Map(rateCard.map((r) => [r.slug, r]));
const existingBySlug = new Map(existingProducts.map((p) => [p.slug, p]));

const problems = [];
const warnings = [];
const covers = [];
const pieces = [];

for (const folder of await dirs(rootPath)) {
  const collection = collections.find((c) => norm(c.name) === norm(folder) || c.slug === slugify(folder));
  if (!collection) {
    problems.push(`"${folder}/" isn't a collection (${collections.map((c) => c.name).join(", ")}). Create it in /admin/collections or rename the folder.`);
    continue;
  }
  const collectionPath = join(rootPath, folder);

  const cover = (await files(collectionPath)).find((f) => /^cover\.(jpe?g|png|webp)$/i.test(f));
  if (cover) covers.push({ collection, file: join(collectionPath, cover) });

  for (const pieceFolder of await dirs(collectionPath)) {
    const where = `${folder}/${pieceFolder}/`;
    const path = join(collectionPath, pieceFolder);
    const all = await files(path);
    const photos = all.filter((f) => PHOTO_EXT.has(extname(f).toLowerCase())).map((f) => join(path, f));
    const skipped = all.filter((f) => !PHOTO_EXT.has(extname(f).toLowerCase()) && extname(f).toLowerCase() !== ".txt");
    const aboutFile = all.find((f) => extname(f).toLowerCase() === ".txt");
    const { meta, description } = aboutFile
      ? parseAbout(await readFile(join(path, aboutFile), "utf8"))
      : { meta: {}, description: "" };

    const parsed = parseFolderName(pieceFolder);
    const name = (meta.name || parsed.name).slice(0, 80);
    const tier = (meta.tier || parsed.tier || "").toLowerCase();
    const outfitText = meta["what it is"] || meta["made of"] || parsed.outfitText;
    const outfit = outfitText
      ? findOutfit(outfitText)
      : defaults.outfits.find(
          (o) => o.garments.length === 1 && o.garments[0] === defaults.collectionOutfit[collection.slug],
        );

    const errors = [];
    const Tier = tier ? tier[0].toUpperCase() + tier.slice(1) : "Silver";
    if (!TIERS.includes(tier)) {
      errors.push(
        parsed.notATier
          ? `"${parsed.notATier}" isn't a tier — end the folder name with Bronze, Silver or Gold`
          : 'add the tier at the end of the folder name, e.g. "… - Silver"',
      );
    }
    if (!outfit) {
      errors.push(
        outfitText
          ? `"${outfitText}" isn't a garment I know — use one of: ${defaults.outfits.map((o) => o.aliases[0]).join(", ")}`
          : `say what it is, e.g. "${name} - Agbada - ${Tier}" (only needed in collections that hold more than one kind of garment)`,
      );
    } else if (!outfit.garments.every((g) => rateBySlug.has(g))) {
      errors.push(`"${outfit.label}" isn't on the rate card`);
    }
    if (photos.length === 0) errors.push("no photos (JPEG, PNG or WebP)");
    if (errors.length) {
      problems.push(`${where}: ${errors.join("; ")}`);
      continue;
    }
    if (skipped.length) warnings.push(`${where}: ignored ${skipped.join(", ")} (only JPEG, PNG, WebP and .txt are read — export iPhone HEIC photos as JPEG)`);

    const garments = outfit.garments;
    const full = garments.reduce((sum, g) => (sum == null || rateBySlug.get(g)[`full_${tier}`] == null ? null : sum + rateBySlug.get(g)[`full_${tier}`]), 0);
    const first = garments[0];
    const shown = meta.colour?.slice(0, 40);
    pieces.push({
      where,
      collection,
      slug: slugify(name),
      name,
      description,
      tier,
      outfit,
      price: full,
      featured: /^(yes|y|true|1)$/i.test(meta.featured ?? ""),
      fabrics: defaults.fabrics[first] ?? defaults.fabrics.default,
      colours: shown
        ? [shown, ...defaults.colours.filter((c) => c.toLowerCase() !== shown.toLowerCase())]
        : defaults.colours,
      addOns: (defaults.addOns[first] ?? []).filter((s) => !garments.includes(s)),
      photos,
    });
  }
}

// Two folders with the same name would fight over one web address.
const seen = new Map();
for (const p of pieces) {
  if (!p.slug) problems.push(`${p.where}: the name needs letters or numbers`);
  else if (seen.has(p.slug)) problems.push(`${p.where}: same name as ${seen.get(p.slug)} — rename one`);
  else seen.set(p.slug, p.where);
}

// ─── Plan ────────────────────────────────────────────────────────────────────

const importing = new Set(pieces.map((p) => p.slug));
const toRemove = REMOVE_MISSING ? existingProducts.filter((p) => !importing.has(p.slug)) : [];
const action = (p) => (existingBySlug.has(p.slug) ? (UPDATE ? "update" : "skip (exists)") : "new");

console.log(`\n${APPLY ? "IMPORTING" : "PREVIEW — nothing is changed until you add --apply"}  ·  ${rootPath}\n`);
for (const c of covers) console.log(`  cover    ${c.collection.name.padEnd(10)} ${basename(c.file)}`);
for (const p of pieces) {
  console.log(
    `  ${action(p).padEnd(14)} ${p.collection.name.padEnd(10)} ${p.name.padEnd(30)} ${p.outfit.label.padEnd(28)} ${p.tier.padEnd(7)} ${naira(p.price).padStart(10)}  ${p.photos.length} photo${p.photos.length === 1 ? "" : "s"}${p.featured ? "  ★ homepage" : ""}`,
  );
}
for (const p of toRemove) console.log(`  remove         ${p.name}  (${p.slug})`);
console.log(
  `\n  ${pieces.filter((p) => action(p) === "new").length} new · ${pieces.filter((p) => action(p) === "update").length} updated · ${pieces.filter((p) => action(p).startsWith("skip")).length} skipped · ${toRemove.length} removed · ${covers.length} covers`,
);

if (problems.length) {
  console.log(`\n  ${problems.length} problem${problems.length === 1 ? "" : "s"} — fix ${problems.length === 1 ? "it" : "them"} and run again:`);
  for (const p of problems) console.log(`   · ${p}`);
}
if (warnings.length) {
  console.log("\n  Note:");
  for (const w of warnings) console.log(`   · ${w}`);
}

if (!APPLY) {
  console.log(problems.length ? "\nFix the problems, then preview again.\n" : "\nLooks right? Run again with --apply.\n");
  process.exit(problems.length ? 1 : 0);
}
if (problems.length) {
  console.error("\nNot imported: fix the problems above first.\n");
  process.exit(1);
}

// ─── Apply ───────────────────────────────────────────────────────────────────

for (const c of covers) {
  const photo = await uploadPhoto(c.file, "collections");
  must(
    await supabase
      .from("collections")
      .update({ hero_image_path: photo.path, hero_image_alt: `${c.collection.name} collection`, hero_image_cutout: photo.cutout, hero_image_position: null })
      .eq("id", c.collection.id),
    `Cover for ${c.collection.name}`,
  );
  if (c.collection.hero_image_path?.startsWith("collections/")) await removeFiles([c.collection.hero_image_path]);
  console.log(`✓ cover ${c.collection.name}`);
}

const order = new Map();
for (const p of pieces) {
  const n = (order.get(p.collection.id) ?? 0) + 1;
  order.set(p.collection.id, n);
  const existing = existingBySlug.get(p.slug);
  if (existing && !UPDATE) continue;

  const fields = {
    name: p.name,
    collection_id: p.collection.id,
    description: p.description,
    price: null,
    featured: p.featured,
    available: true,
    sort_order: n,
    fabrics: p.fabrics,
    colours: p.colours,
    garments: p.outfit.garments,
    tiers: [p.tier],
    add_ons: p.addOns,
  };

  const uploaded = [];
  try {
    for (const file of p.photos) uploaded.push(await uploadPhoto(file, "products"));
  } catch (err) {
    await removeFiles(uploaded.map((u) => u.path));
    throw err;
  }

  let id = existing?.id;
  let oldMedia = [];
  if (existing) {
    must(await supabase.from("products").update(fields).eq("id", id), `Update ${p.name}`);
    oldMedia = must(await supabase.from("product_media").select("id, path").eq("product_id", id), `Photos of ${p.name}`);
  } else {
    id = must(await supabase.from("products").insert({ slug: p.slug, ...fields }).select("id").single(), `Create ${p.name}`).id;
  }

  must(
    await supabase.from("product_media").insert(
      uploaded.map((u, i) => ({
        product_id: id,
        path: u.path,
        alt: i === 0 ? p.name : `${p.name} — photo ${i + 1}`,
        type: i === 0 ? "hero" : "gallery",
        cutout: u.cutout,
        width: u.width,
        height: u.height,
        sort_order: i,
      })),
    ),
    `Photos of ${p.name}`,
  );
  if (oldMedia.length) {
    must(await supabase.from("product_media").delete().in("id", oldMedia.map((m) => m.id)), `Old photos of ${p.name}`);
    await removeFiles(oldMedia.map((m) => m.path));
  }
  console.log(`${existing ? "↻" : "✓"} ${p.collection.name} / ${p.name}`);
}

for (const p of toRemove) {
  const media = must(await supabase.from("product_media").select("path").eq("product_id", p.id), `Photos of ${p.name}`);
  must(await supabase.from("products").delete().eq("id", p.id), `Remove ${p.name}`);
  await supabase.from("slug_redirects").delete().eq("target_id", p.id);
  await removeFiles(media.map((m) => m.path));
  console.log(`✗ removed ${p.name}`);
}

console.log(
  "\nDone. The site picks this up on the next page load in development; on the live site, save anything in /admin (or redeploy) to refresh the cached pages.\n",
);
