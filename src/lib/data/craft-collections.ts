export const CRAFT_STAGES = [
  "The Fabric",
  "The Pattern",
  "The Cut",
  "The Stitch",
  "The Details",
  "The Final Look",
] as const;

export interface CraftImage {
  src: string;
  alt: string;
  /** CSS object-position for the fabric crop on mobile. */
  position?: string;
  /** Intrinsic width / height of the fabric image. */
  aspect: number;
  /** Desktop fabric width as a percentage of the stage, anchored bottom-left.
   * Lower = smaller folds (zoomed out); raise it if a gap shows at the top. */
  width: number;
}

export interface CraftGarment {
  src: string;
  alt: string;
  /** Intrinsic width / height, so the layer keeps its true proportions. */
  aspect: number;
  /** Height of the garment layer as a percentage of the stage. */
  height: number;
  /** Desktop horizontal centre as a percentage of the stage (default 58.5).
   * Wide garments shift left so their sleeves clear the process column. */
  centerX?: number;
}

export interface CraftCollection {
  id: "native" | "suits" | "senator";
  title: string;
  tagline: [string, string];
  href: string;
  cta: string;
  backdrop: string;
  fabric: CraftImage;
  garment: CraftGarment;
}

/*
 * Each collection's assets live at /images/collections/<id>/: `fabric` and
 * `garment` are transparent WebP cutouts, `backdrop` an opaque WebP.
 */
export const CRAFT_COLLECTIONS: CraftCollection[] = [
  {
    id: "native",
    title: "Native",
    tagline: ["From cloth", "to character."],
    href: "/collections/native",
    cta: "Explore Native",
    backdrop: "/images/collections/native/backdrop.webp",
    fabric: {
      src: "/images/collections/native/fabric.webp",
      alt: "Brown Agbada cloth, woven with a copper geometric motif, falling in heavy folds",
      position: "50% 100%",
      aspect: 1536 / 1024,
      width: 82,
    },
    garment: {
      src: "/images/collections/native/garment.webp",
      alt: "The finished Agbada on a tailor's form, embroidered bib and flowing sleeves",
      aspect: 1299 / 1211,
      height: 95,
    },
  },
  {
    id: "suits",
    title: "Suits",
    tagline: ["Confidence,", "tailored."],
    href: "/collections/suits",
    cta: "Explore Suits",
    backdrop: "/images/collections/suits/backdrop.webp",
    fabric: {
      src: "/images/collections/suits/fabric.webp",
      alt: "Charcoal worsted wool with a fine copper pinstripe, falling in soft folds",
      position: "50% 100%",
      aspect: 1536 / 1024,
      width: 82,
    },
    garment: {
      src: "/images/collections/suits/garment.webp",
      alt: "The finished pinstripe three-piece suit on a tailor's form, peak lapels and white pocket square",
      aspect: 1146 / 1373,
      height: 95,
    },
  },
  {
    id: "senator",
    title: "Senator",
    tagline: ["Modern", "heritage."],
    href: "/collections/senator",
    cta: "Explore Senator",
    backdrop: "/images/collections/senator/backdrop.webp",
    fabric: {
      src: "/images/collections/senator/fabric.webp",
      alt: "Ivory Senator cloth with a fine grid weave and gold floral embroidered bands, gathered in folds",
      position: "50% 100%",
      aspect: 1536 / 1024,
      width: 82,
    },
    garment: {
      src: "/images/collections/senator/garment.webp",
      alt: "The finished ivory Senator on a tailor's form, embroidered placket beneath an open overlay",
      aspect: 1536 / 1024,
      height: 86,
      centerX: 55,
    },
  },
];
