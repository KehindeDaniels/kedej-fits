// Seeds the catalogue with real photography: 42 pieces across the six
// collections, each with photos from Pexels (free for commercial use, no
// attribution required — sources are kept below so credit can be given).
//
//   node --env-file=.env.local scripts/seed-live-catalogue.mjs
//
// Safe to re-run. Everything is keyed by slug:
//   · collections keep their copy; only their cover photo is replaced
//   · products are created or updated (name, copy, options, rate-card link)
//   · each product's photos are replaced by the ones listed here
//
// Prices are NOT set here. Each piece names the rate-card garments it is made
// of and the one tier it is made in; the owner's rate card prices it.
//
// Photos are downloaded from images.pexels.com, converted to WebP and
// uploaded to the `catalogue` bucket. Gallery shots of a piece always come
// from the same shoot as its main photo — never a different garment.

import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (see .env.example).");
  process.exit(1);
}

const supabase = createClient(url, secret, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// ─── Options offered on the product page, per garment family ────────────────

const FABRICS = {
  agbada: ["Aso-oke", "Brocade", "Damask (Guinea)", "Cashmere", "Help me choose"],
  senator: ["Cashmere", "Wool blend", "Linen", "Cotton", "Help me choose"],
  kaftan: ["Cotton", "Linen", "Cashmere", "Voile", "Help me choose"],
  suit: ["Italian wool", "Wool-mohair", "Linen", "Help me choose"],
  // The shirt fabric is set by the tier (Akube / China New / Turkey).
  shirt: [],
};

/** The colour shown first, then the usual alternatives. */
const colours = (shown, ...rest) => [shown, ...rest, "Something else"];

// ─── Collection covers ───────────────────────────────────────────────────────

const COLLECTION_COVERS = {
  native: { photo: 37283607, alt: "A man in a brown and gold striped aso-oke Agbada with coral beads and a carved staff", position: "50% 15%" },
  agbada: { photo: 34821105, alt: "A man in a slate-grey Agbada with a geometric embroidered bib and a patterned cap", position: "50% 10%" },
  senator: { photo: 34362607, alt: "A man in a navy Senator against a warm studio backdrop", position: "50% 15%" },
  kaftans: { photo: 35277319, alt: "A man in an ivory kaftan with gold embroidery at the neckline and a patterned cap", position: "50% 10%" },
  suits: { photo: 2474308, alt: "A man in a navy three-piece suit with a pocket square against a dark backdrop", position: "50% 15%" },
  shirts: { photo: 5082976, alt: "A man in a white band-collar shirt in soft window light", position: "50% 20%" },
};

// ─── Products ────────────────────────────────────────────────────────────────
// photos: [main, ...same-shoot gallery shots]

const PRODUCTS = [
  // Native — Yoruba-rooted ceremony wear
  {
    collection: "native", slug: "brocade-agbada", name: "Brocade Agbada", featured: true,
    description: "A full-drape Agbada in deep wine brocade, with a tonal embroidered bib and matching cap. Cut for ceremony and built to move.",
    garments: ["kaftan-three-piece"], tier: "gold", fabrics: FABRICS.agbada, colours: colours("Wine", "Black", "Navy", "Ivory"),
    photos: [
      { id: 31485660, alt: "A man in a wine brocade Agbada with an embroidered bib, one side of the robe draped over his arm" },
      { id: 31485635, alt: "The wine brocade Agbada worn open, showing the embroidered tunic beneath" },
    ],
  },
  {
    collection: "native", slug: "heritage-aso-oke-agbada", name: "Heritage Aso-Oke Agbada", featured: true,
    description: "Hand-woven aso-oke in cocoa brown and gold stripes, finished with a woven fila. The cloth of family occasions, cut with a modern shoulder.",
    garments: ["kaftan-three-piece"], tier: "gold", fabrics: FABRICS.agbada, colours: colours("Cocoa and gold", "Wine and gold", "Ivory and silver"),
    photos: [
      { id: 37283607, alt: "A man in a brown and gold striped aso-oke Agbada with coral beads and a carved staff" },
      { id: 37283602, alt: "Close portrait in the Heritage Aso-Oke Agbada and matching fila" },
    ],
  },
  {
    collection: "native", slug: "royal-blue-aso-oke", name: "Royal Blue Aso-Oke",
    description: "Indigo aso-oke with magenta stripes, worn with a matching cap and beads. A bold Agbada for the front row of the celebration.",
    garments: ["kaftan-three-piece"], tier: "silver", fabrics: FABRICS.agbada, colours: colours("Indigo and magenta", "Indigo and silver", "Green and gold"),
    photos: [
      { id: 37331114, alt: "A man in an indigo aso-oke Agbada with magenta stripes, beads and a matching cap" },
      { id: 37335100, alt: "Smiling portrait in the Royal Blue Aso-Oke Agbada" },
      { id: 37335109, alt: "The Royal Blue Aso-Oke Agbada seated, the robe spread in full" },
    ],
  },
  {
    collection: "native", slug: "lilac-thread-agbada", name: "Lilac Thread Agbada",
    description: "Dove-grey Agbada with lilac embroidery traced down the chest, worn with a matching fila and carved staff. Quiet colour, loud detail.",
    garments: ["kaftan-three-piece"], tier: "silver", fabrics: FABRICS.agbada, colours: colours("Dove grey and lilac", "Ivory and gold", "Sky and silver"),
    photos: [
      { id: 37340988, alt: "A man in a dove-grey Agbada with lilac embroidery, standing in a garden with a staff" },
      { id: 37340989, alt: "The Lilac Thread Agbada with the robe gathered over the arms" },
    ],
  },
  {
    collection: "native", slug: "midnight-cord-agbada", name: "Midnight Cord Agbada",
    description: "Midnight-navy Agbada with white cord embroidery in a looping motif, finished with a woven cap. Effortless for evening ceremony.",
    garments: ["kaftan-three-piece"], tier: "bronze", fabrics: FABRICS.agbada, colours: colours("Midnight navy", "Black", "Wine"),
    photos: [{ id: 6109557, alt: "A man in a midnight-navy Agbada with white cord embroidery and a woven cap against a brown backdrop" }],
  },
  {
    collection: "native", slug: "crimson-buba-and-sokoto", name: "Crimson Buba & Sokoto",
    description: "A crimson buba and sokoto with a matching fila — the classic two-piece, made to be worn in pairs by brothers and groomsmen.",
    garments: ["kaftan-two-piece"], tier: "bronze", fabrics: FABRICS.kaftan, colours: colours("Crimson", "Emerald", "Royal blue", "Ivory"),
    photos: [{ id: 40459721, alt: "Two men in matching crimson buba and sokoto with fila caps, seated" }],
  },

  // Agbada — the grand three-piece
  {
    collection: "agbada", slug: "slate-grand-agbada", name: "Slate Grand Agbada", featured: true,
    description: "Slate-grey Agbada with a geometric embroidered bib in black and white thread. Full drape, sharp lines, worn with a patterned cap.",
    garments: ["kaftan-three-piece"], tier: "gold", fabrics: FABRICS.agbada, colours: colours("Slate grey", "Charcoal", "Ivory"),
    photos: [
      { id: 34821105, alt: "A man in a slate-grey Agbada with a geometric embroidered bib and a patterned cap" },
      { id: 34821107, alt: "The Slate Grand Agbada seated, robe draped across the knees" },
    ],
  },
  {
    collection: "agbada", slug: "ivory-ceremony-agbada", name: "Ivory Ceremony Agbada",
    description: "Ivory Agbada with embroidery at the chest and hem, worn with a gold fila. The piece for weddings, chieftaincy and the day itself.",
    garments: ["kaftan-three-piece"], tier: "gold", fabrics: FABRICS.agbada, colours: colours("Ivory", "Champagne", "White and silver"),
    photos: [{ id: 36445251, alt: "A man in an ivory Agbada with embroidery at the chest and hem, wearing a gold cap" }],
  },
  {
    collection: "agbada", slug: "emerald-aso-oke-agbada", name: "Emerald Aso-Oke Agbada",
    description: "Emerald and ivory striped aso-oke Agbada with a matching cap. Rich, structured cloth with the weight to hold its shape.",
    garments: ["kaftan-three-piece"], tier: "gold", fabrics: FABRICS.agbada, colours: colours("Emerald and ivory", "Wine and ivory", "Indigo and ivory"),
    photos: [{ id: 36690235, alt: "A man in an emerald and ivory striped aso-oke Agbada with a cap, holding a staff" }],
  },
  {
    collection: "agbada", slug: "champagne-agbada", name: "Champagne Agbada",
    description: "Soft champagne Agbada with a gold embroidered placket, worn with a patterned cap. Warm, light and made for daytime celebration.",
    garments: ["kaftan-three-piece"], tier: "silver", fabrics: FABRICS.agbada, colours: colours("Champagne", "Ivory", "Peach"),
    photos: [{ id: 34974189, alt: "A man in a champagne Agbada with a gold embroidered placket and patterned cap" }],
  },
  {
    collection: "agbada", slug: "sky-wedding-agbada", name: "Sky Wedding Agbada",
    description: "Pale sky-blue Agbada with a navy embroidered bib — a wedding-guest favourite, cut generously at the sleeve.",
    garments: ["kaftan-three-piece"], tier: "silver", fabrics: FABRICS.agbada, colours: colours("Sky blue", "Mint", "Ivory"),
    photos: [{ id: 35100573, alt: "A man in a pale sky-blue Agbada with a navy embroidered bib at a wedding" }],
  },
  {
    collection: "agbada", slug: "navy-embroidered-agbada", name: "Navy Embroidered Agbada",
    description: "Deep navy Agbada with tonal blue embroidery around the neck and chest. Understated by day, commanding by night.",
    garments: ["kaftan-three-piece"], tier: "silver", fabrics: FABRICS.agbada, colours: colours("Navy", "Black", "Bottle green"),
    photos: [{ id: 34698083, alt: "A man in a navy Agbada with blue embroidery around the neckline, standing indoors" }],
  },
  {
    collection: "agbada", slug: "lavender-agbada", name: "Lavender Agbada",
    description: "A lavender Agbada with tonal embroidery — light cloth, easy drape, and a colour that stands apart from the crowd.",
    garments: ["kaftan-three-piece"], tier: "bronze", fabrics: FABRICS.agbada, colours: colours("Lavender", "Dusty pink", "Sky blue"),
    photos: [{ id: 39731524, alt: "A man in a lavender Agbada walking on a modern balcony" }],
  },
  {
    collection: "agbada", slug: "azure-gold-agbada", name: "Azure & Gold Agbada",
    description: "Azure Agbada with a hand-finished gold embroidered bib and lace-edged sleeves.",
    garments: ["kaftan-three-piece"], tier: "bronze", fabrics: FABRICS.agbada, colours: colours("Azure and gold", "Ivory and gold", "Wine and gold"),
    photos: [{ id: 8526759, alt: "A man in an azure Agbada with a gold embroidered bib against a brown backdrop" }],
  },

  // Senator — the two-piece, refined
  {
    collection: "senator", slug: "classic-senator", name: "Classic Senator", featured: false,
    description: "The Senator, reworked — clean lines, a structured collar and a long tunic over straight trousers, in deep navy.",
    garments: ["kaftan-two-piece"], tier: "silver", addOns: ["pants"], fabrics: FABRICS.senator, colours: colours("Navy", "Black", "Stone", "Wine"),
    photos: [{ id: 34362607, alt: "A man in a navy Senator against a warm studio backdrop" }],
  },
  {
    collection: "senator", slug: "linen-senator", name: "Linen Senator",
    description: "Lightweight cream linen Senator for warm-weather occasions — a soft collar, concealed placket and an easy fit.",
    garments: ["kaftan-two-piece"], tier: "bronze", addOns: ["pants"], fabrics: FABRICS.senator, colours: colours("Cream", "Sand", "White"),
    photos: [{ id: 35331756, alt: "A man in a cream linen Senator and patterned cap against a pale backdrop" }],
  },
  {
    collection: "senator", slug: "stone-senator", name: "Stone Senator",
    description: "A stone-beige Senator with a short collar and straight hem — the everyday piece, made to your measure.",
    garments: ["kaftan-two-piece"], tier: "bronze", addOns: ["pants"], fabrics: FABRICS.senator, colours: colours("Stone", "Navy", "Olive"),
    photos: [{ id: 34362606, alt: "A man in a stone-beige Senator against a warm studio backdrop" }],
  },
  {
    collection: "senator", slug: "cocoa-placket-senator", name: "Cocoa Placket Senator", featured: true,
    description: "Cocoa-brown tonal-stripe Senator with an embroidered placket and matching chest pocket. Shown with a woven cap.",
    garments: ["kaftan-two-piece"], tier: "gold", addOns: ["pants"], fabrics: FABRICS.senator, colours: colours("Cocoa", "Black", "Navy"),
    photos: [
      { id: 35193994, alt: "A man in a cocoa-brown Senator with an embroidered placket and pocket, wearing sunglasses and a woven cap" },
      { id: 35193995, alt: "The Cocoa Placket Senator from the side, head turned" },
    ],
  },
  {
    collection: "senator", slug: "onyx-senator", name: "Onyx Senator",
    description: "A black Senator with tonal embroidery at the pocket. The sharpest thing you can wear to an evening event without a jacket.",
    garments: ["kaftan-two-piece"], tier: "gold", addOns: ["pants"], fabrics: FABRICS.senator, colours: colours("Black", "Charcoal", "Midnight navy"),
    photos: [{ id: 32919054, alt: "A man in a black Senator and embroidered cap against a mottled studio backdrop" }],
  },
  {
    collection: "senator", slug: "sky-senator", name: "Sky Senator",
    description: "Ice-blue Senator with a long tunic and slim trousers. Cool, crisp and right for daytime ceremony.",
    garments: ["kaftan-two-piece"], tier: "silver", addOns: ["pants"], fabrics: FABRICS.senator, colours: colours("Ice blue", "White", "Grey"),
    photos: [{ id: 31568694, alt: "A man in an ice-blue Senator and cap against a deep blue backdrop" }],
  },
  {
    collection: "senator", slug: "periwinkle-senator", name: "Periwinkle Senator",
    description: "A periwinkle Senator with a stitched placket and chest pocket — a soft colour with a tailored finish.",
    garments: ["kaftan-two-piece"], tier: "silver", addOns: ["pants"], fabrics: FABRICS.senator, colours: colours("Periwinkle", "Sky blue", "Stone"),
    photos: [{ id: 39459532, alt: "A man in a periwinkle Senator and cap seated on an upholstered bench" }],
  },
  {
    collection: "senator", slug: "sage-senator", name: "Sage Senator",
    description: "Sage-green Senator in a light cloth, cut for heat and long days on your feet.",
    garments: ["kaftan-two-piece"], tier: "bronze", addOns: ["pants"], fabrics: FABRICS.senator, colours: colours("Sage", "Olive", "Stone"),
    photos: [{ id: 39634278, alt: "A man in a sage-green Senator and cap walking down a sunny street" }],
  },

  // Kaftans — easy, clean-lined native wear
  {
    collection: "kaftans", slug: "ivory-kaftan", name: "Ivory Kaftan", featured: true,
    description: "Understated ivory kaftan with gold embroidery traced around the neckline — for daytime ceremony and quiet occasions.",
    garments: ["kaftan-two-piece"], tier: "gold", addOns: ["pants"], fabrics: FABRICS.kaftan, colours: colours("Ivory", "White", "Champagne"),
    photos: [{ id: 35277319, alt: "A man in an ivory kaftan with gold embroidery at the neckline and a patterned cap" }],
  },
  {
    collection: "kaftans", slug: "cream-embroidered-kaftan", name: "Cream Embroidered Kaftan",
    description: "A cream kaftan with an embroidered placket and kufi cap, relaxed through the body and finished by hand.",
    garments: ["kaftan-two-piece"], tier: "gold", addOns: ["pants"], fabrics: FABRICS.kaftan, colours: colours("Cream", "Ivory", "Sand"),
    photos: [{ id: 19583851, alt: "A man in a cream kaftan with an embroidered placket and a kufi cap, seated" }],
  },
  {
    collection: "kaftans", slug: "pinstripe-kaftan", name: "Pinstripe Kaftan",
    description: "Ivory kaftan in a fine pinstripe, long in the tunic and clean at the collar.",
    garments: ["kaftan-two-piece"], tier: "silver", addOns: ["pants"], fabrics: FABRICS.kaftan, colours: colours("Ivory pinstripe", "Grey pinstripe", "Navy pinstripe"),
    photos: [{ id: 33356793, alt: "A man in an ivory pinstripe kaftan against a red backdrop" }],
  },
  {
    collection: "kaftans", slug: "lounge-kaftan", name: "Lounge Kaftan",
    description: "Butter-cream kaftan and trousers with an embroidered cap — the relaxed set for Sunday visits and family lunches.",
    garments: ["kaftan-two-piece"], tier: "silver", addOns: ["pants"], fabrics: FABRICS.kaftan, colours: colours("Butter cream", "White", "Pale grey"),
    photos: [{ id: 30075301, alt: "A man in a butter-cream kaftan and embroidered cap seated in an armchair" }],
  },
  {
    collection: "kaftans", slug: "white-studio-kaftan", name: "White Studio Kaftan",
    description: "A crisp white kaftan with subtle embroidery and a white fila — simple, sharp and always right.",
    garments: ["kaftan-two-piece"], tier: "bronze", addOns: ["pants"], fabrics: FABRICS.kaftan, colours: colours("White", "Ivory", "Sky blue"),
    photos: [{ id: 29824629, alt: "A man in a white embroidered kaftan and fila against a textured studio backdrop" }],
  },
  {
    collection: "kaftans", slug: "mustard-kaftan", name: "Mustard Kaftan",
    description: "Mustard kaftan in a tonal stripe, with a fine embroidered placket. A bright colour for an easy day.",
    garments: ["kaftan-two-piece"], tier: "bronze", addOns: ["pants"], fabrics: FABRICS.kaftan, colours: colours("Mustard", "Ochre", "Olive"),
    photos: [{ id: 34735729, alt: "A man in a mustard kaftan and cap against a pale blue backdrop" }],
  },
  {
    collection: "kaftans", slug: "sunflower-two-piece", name: "Sunflower Two-Piece",
    description: "A sunflower-yellow short-sleeve kaftan and trousers, piped at the placket. Made for owambe.",
    garments: ["kaftan-two-piece"], tier: "bronze", addOns: [], fabrics: FABRICS.kaftan, colours: colours("Sunflower", "Coral", "Emerald"),
    photos: [{ id: 34275056, alt: "A man in a sunflower-yellow short-sleeve kaftan and trousers against a pale backdrop" }],
  },

  // Suits — modern tailoring
  {
    collection: "suits", slug: "charcoal-three-piece", name: "Charcoal Three-Piece", featured: false,
    description: "A charcoal three-piece for the room that needs no introduction — peak lapel, double-breasted waistcoat, worn open at the collar.",
    garments: ["suit", "waistcoat"], tier: "gold", addOns: ["shirt"], fabrics: FABRICS.suit, colours: colours("Charcoal", "Navy", "Black"),
    photos: [{ id: 7554984, alt: "A man in a charcoal three-piece suit leaning against a textured wall" }],
  },
  {
    collection: "suits", slug: "midnight-two-piece", name: "Midnight Two-Piece",
    description: "A precision-tailored two-piece in midnight wool — notch lapel, sharp shoulder, worn with a slim tie.",
    garments: ["suit"], tier: "silver", addOns: ["waistcoat", "shirt", "pants"], fabrics: FABRICS.suit, colours: colours("Midnight", "Charcoal", "Navy"),
    photos: [{ id: 7536613, alt: "A man in a midnight two-piece suit and tie in an elegant interior" }],
  },
  {
    collection: "suits", slug: "evening-navy-three-piece", name: "Evening Navy Three-Piece",
    description: "Navy three-piece with a silk pocket square — the evening suit, cut close and finished by hand.",
    garments: ["suit", "waistcoat"], tier: "gold", addOns: ["shirt"], fabrics: FABRICS.suit, colours: colours("Navy", "Midnight", "Charcoal"),
    photos: [{ id: 2474308, alt: "A man in a navy three-piece suit with a pocket square against a dark backdrop" }],
  },
  {
    collection: "suits", slug: "navy-double-breasted", name: "Navy Double-Breasted",
    description: "A double-breasted navy suit with a red tie and pocket square. Strong shoulder, long lapel, the classic power cut.",
    garments: ["suit"], tier: "gold", addOns: ["shirt"], fabrics: FABRICS.suit, colours: colours("Navy", "Charcoal", "Black"),
    photos: [{ id: 9512950, alt: "A man in a navy double-breasted suit with a red tie and pocket square, full length" }],
  },
  {
    collection: "suits", slug: "cognac-three-piece", name: "Cognac Three-Piece", featured: true,
    description: "A cognac three-piece with a matching waistcoat, worn with a patterned tie and lapel pin. Warm colour, sharp tailoring.",
    garments: ["suit", "waistcoat"], tier: "silver", addOns: ["shirt"], fabrics: FABRICS.suit, colours: colours("Cognac", "Tobacco", "Olive"),
    photos: [
      { id: 32798926, alt: "A man in a cognac three-piece suit and patterned tie, fastening his jacket" },
      { id: 32798902, alt: "The Cognac Three-Piece seen in three-quarter view among trees" },
      { id: 32798907, alt: "The Cognac Three-Piece full length, one hand at the jacket" },
    ],
  },
  {
    collection: "suits", slug: "sapphire-three-piece", name: "Sapphire Three-Piece",
    description: "A sapphire suit over a contrasting dove-grey waistcoat, with a teal tie. A wedding-day suit with colour.",
    garments: ["suit", "waistcoat"], tier: "silver", addOns: ["shirt"], fabrics: FABRICS.suit, colours: colours("Sapphire", "Royal blue", "Navy"),
    photos: [
      { id: 17093685, alt: "A man in a sapphire suit with a dove-grey waistcoat and teal tie" },
      { id: 17093688, alt: "The Sapphire Three-Piece full length, walking outdoors" },
    ],
  },
  {
    collection: "suits", slug: "navy-mandarin-suit", name: "Navy Mandarin Suit",
    description: "A navy suit with a mandarin collar and gold buttons — tailoring that borrows from native wear.",
    garments: ["suit"], tier: "silver", addOns: ["pants"], fabrics: FABRICS.suit, colours: colours("Navy", "Black", "Wine"),
    photos: [{ id: 32694799, alt: "A man in a navy mandarin-collar suit with gold buttons, leaning on a railing outdoors" }],
  },
  {
    collection: "suits", slug: "tobacco-three-piece", name: "Tobacco Three-Piece",
    description: "A tobacco-brown three-piece worn with an open dark shirt. Relaxed in attitude, precise in cut.",
    garments: ["suit", "waistcoat"], tier: "bronze", addOns: ["shirt"], fabrics: FABRICS.suit, colours: colours("Tobacco", "Cognac", "Charcoal"),
    photos: [{ id: 18327464, alt: "A man in a tobacco-brown three-piece suit and open-collar shirt outdoors" }],
  },
  {
    collection: "suits", slug: "slate-three-piece", name: "Slate Three-Piece",
    description: "A slate-blue three-piece with a slim tie — a confident everyday suit that works for the office and the reception.",
    garments: ["suit", "waistcoat"], tier: "bronze", addOns: ["shirt"], fabrics: FABRICS.suit, colours: colours("Slate blue", "Grey", "Navy"),
    photos: [
      { id: 34793729, alt: "A man in a slate-blue three-piece suit and sunglasses against a pale blue backdrop" },
      { id: 34793738, alt: "The Slate Three-Piece, hands at the sides, full length" },
    ],
  },
  {
    collection: "suits", slug: "garden-blue-three-piece", name: "Garden Blue Three-Piece",
    description: "A mid-blue three-piece, worn with an Ankara tie and pocket square for a garden wedding.",
    garments: ["suit", "waistcoat"], tier: "bronze", addOns: ["shirt"], fabrics: FABRICS.suit, colours: colours("Mid blue", "Sky blue", "Grey"),
    photos: [{ id: 35979244, alt: "A man in a mid-blue three-piece suit with an Ankara tie, walking through a garden" }],
  },

  // Shirts — tier sets the fabric (Akube / China New / Turkey)
  {
    collection: "shirts", slug: "band-collar-shirt", name: "Band-Collar Shirt", featured: true,
    description: "A white band-collar shirt with a soft drape — wear it alone, under a Senator jacket, or buttoned to the top with a suit.",
    garments: ["shirt"], tier: "gold", addOns: ["pants"], fabrics: FABRICS.shirt, colours: colours("White", "Ivory", "Sky blue"),
    photos: [
      { id: 5082976, alt: "A man in a white band-collar shirt in soft window light" },
      { id: 5082975, alt: "The Band-Collar Shirt, half-length portrait" },
      { id: 5083012, alt: "The Band-Collar Shirt worn with arms folded" },
    ],
  },
  {
    collection: "shirts", slug: "studio-white-shirt", name: "Studio White Shirt",
    description: "A classic white point-collar shirt, cut close through the body for suits and waistcoats.",
    garments: ["shirt"], tier: "silver", addOns: ["pants"], fabrics: FABRICS.shirt, colours: colours("White", "Pale blue", "Pink"),
    photos: [
      { id: 6144031, alt: "Side profile of a man in a white point-collar shirt against a dark backdrop" },
      { id: 6144040, alt: "The Studio White Shirt, hands clasped, against a dark backdrop" },
    ],
  },
  {
    collection: "shirts", slug: "everyday-white-shirt", name: "Everyday White Shirt",
    description: "A white shirt for every day — open at the collar, easy at the cuff, and made to your measure.",
    garments: ["shirt"], tier: "bronze", addOns: ["pants"], fabrics: FABRICS.shirt, colours: colours("White", "Light blue", "Black"),
    photos: [{ id: 697509, alt: "A man in a white shirt and wristwatch against a dark backdrop, hand at his collar" }],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const pexelsPage = (id) => `https://www.pexels.com/photo/${id}/`;
const photoCache = new Map();

/** Retries flaky network calls (downloads and uploads) a few times. */
async function retry(what, fn, attempts = 4) {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i >= attempts) throw err;
      console.warn(`  ! ${what} failed (${err.message}) — retry ${i}`);
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
}

/** Downloads a Pexels photo, converts it to WebP and uploads it once. */
async function uploadPhoto(id, path) {
  if (!photoCache.has(id)) {
    const bytes = await retry(`download ${id}`, async () => {
      const res = await fetch(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1800`);
      if (!res.ok) throw new Error(`Download ${pexelsPage(id)}: HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    });
    const { data, info } = await sharp(bytes)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true });
    photoCache.set(id, { data, width: info.width, height: info.height });
  }
  const photo = photoCache.get(id);
  await retry(`upload ${path}`, async () => {
    const { error } = await supabase.storage
      .from("catalogue")
      .upload(path, photo.data, { contentType: "image/webp", upsert: true });
    if (error) throw new Error(`Upload ${path}: ${error.message}`);
  });
  return photo;
}

function must({ data, error }, what) {
  if (error) throw new Error(`${what}: ${error.message}`);
  return data;
}

// ─── Collections: cover photos ───────────────────────────────────────────────

const collections = must(await supabase.from("collections").select("id, slug"), "Load collections");
const collectionId = new Map(collections.map((c) => [c.slug, c.id]));

for (const [slug, cover] of Object.entries(COLLECTION_COVERS)) {
  const id = collectionId.get(slug);
  if (!id) throw new Error(`Collection "${slug}" missing — run scripts/seed-catalogue.mjs first.`);
  const path = `collections/${slug}/pexels-${cover.photo}.webp`;
  await uploadPhoto(cover.photo, path);
  must(
    await supabase
      .from("collections")
      .update({ hero_image_path: path, hero_image_alt: cover.alt, hero_image_cutout: false, hero_image_position: cover.position })
      .eq("id", id),
    `Cover for ${slug}`,
  );
  console.log(`✓ collection ${slug} cover`);
}

// ─── Products ────────────────────────────────────────────────────────────────

const sortInCollection = new Map();

for (const p of PRODUCTS) {
  const order = (sortInCollection.get(p.collection) ?? 0) + 1;
  sortInCollection.set(p.collection, order);

  const fields = {
    collection_id: collectionId.get(p.collection),
    name: p.name,
    description: p.description,
    price: null,
    featured: Boolean(p.featured),
    available: true,
    sort_order: order,
    fabrics: p.fabrics,
    colours: p.colours,
    garments: p.garments,
    tiers: [p.tier],
    add_ons: p.addOns ?? [],
  };

  const existing = must(await supabase.from("products").select("id").eq("slug", p.slug).maybeSingle(), `Look up ${p.slug}`);
  let productId;
  if (existing) {
    must(await supabase.from("products").update(fields).eq("id", existing.id), `Update ${p.slug}`);
    productId = existing.id;
  } else {
    productId = must(
      await supabase.from("products").insert({ slug: p.slug, ...fields }).select("id").single(),
      `Create ${p.slug}`,
    ).id;
  }

  // Replace the piece's photos: upload the new ones, then drop the old rows
  // and any files they pointed at that are no longer used.
  const old = must(await supabase.from("product_media").select("id, path").eq("product_id", productId), `Media for ${p.slug}`);
  const rows = [];
  for (const [n, photo] of p.photos.entries()) {
    const path = `products/${p.slug}/pexels-${photo.id}.webp`;
    const { width, height } = await uploadPhoto(photo.id, path);
    rows.push({
      product_id: productId,
      path,
      alt: photo.alt,
      type: n === 0 ? "model" : "gallery",
      cutout: false,
      position: "50% 20%",
      width,
      height,
      sort_order: n,
    });
  }
  if (old.length) must(await supabase.from("product_media").delete().in("id", old.map((m) => m.id)), `Clear media for ${p.slug}`);
  must(await supabase.from("product_media").insert(rows), `Save media for ${p.slug}`);
  const stale = old.map((m) => m.path).filter((path) => !rows.some((r) => r.path === path));
  if (stale.length) await supabase.storage.from("catalogue").remove(stale);

  console.log(`${existing ? "↻" : "✓"} ${p.collection}/${p.slug} · ${p.tier} · ${p.photos.length} photo(s)`);
}

console.log(`\nDone: ${PRODUCTS.length} pieces, ${photoCache.size} photos.`);
console.log("Photo sources (Pexels licence):");
for (const id of photoCache.keys()) console.log(`  ${pexelsPage(id)}`);
