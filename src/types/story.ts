import type { CatalogueImage, ProductListItem } from "@/types/catalogue";

/*
 * Client testimonials, shaped after the brief's `testimonials`
 * and `testimonial_media` tables (§15–20). Visitors submit without an
 * account; nothing is public until the team approves it.
 */

export type StoryStatus = "pending" | "approved" | "rejected";

export interface StoryMedia extends CatalogueImage {
  type: "image" | "video";
  sortOrder: number;
}

export interface ClientStory {
  id: string;
  /** First name and initial — never a full name. */
  name: string;
  location?: string;
  /** Short line for the card. */
  quote: string;
  /** Fuller account for the story viewer. */
  story: string;
  /** The piece they are wearing — every story leads to a product. */
  productId?: string;
  occasion?: string;
  instagram?: string;
  media: StoryMedia[];
  status: StoryStatus;
  createdAt: string;
}

export interface ClientStoryWithProduct extends ClientStory {
  product?: ProductListItem;
  /** Scene behind cut-out photos, from the piece's collection. */
  backdrop?: string;
}
