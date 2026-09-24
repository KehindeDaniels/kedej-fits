export type StyleCategorySlug = "native" | "suits" | "senator";

export interface StyleCategory {
  slug: StyleCategorySlug;
  name: string;
  description: string;
}

export interface StyleImage {
  url: string;
  alt: string;
  /** Crop focus as a CSS object-position value — see the mock data's note on temporary imagery. */
  objectPosition?: string;
}

export interface Style {
  id: string;
  slug: string;
  name: string;
  category: StyleCategorySlug;
  description: string;
  price?: number;
  currency?: string;
  isFeatured?: boolean;
  /** Optional per-style scroll-driven craft sequence (brief §19) — not built yet regardless of this flag. */
  hasInteractiveStory?: boolean;
  image: StyleImage;
}
