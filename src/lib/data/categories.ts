import type { StyleCategory } from "@/types/style";

export const CATEGORIES: StyleCategory[] = [
  {
    slug: "native",
    name: "Native",
    description:
      "Agbada and native wear — embroidered, ceremonial, unmistakably Nigerian.",
  },
  {
    slug: "suits",
    name: "Suits",
    description: "Tailored suiting built for precision and confidence.",
  },
  {
    slug: "senator",
    name: "Senator",
    description: "Modern heritage — the Senator, reworked for today.",
  },
];

export function getCategory(slug: string) {
  return CATEGORIES.find((category) => category.slug === slug);
}
