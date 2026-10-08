"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/dal";
import { deleteStoryMedia, syncStoryMedia } from "@/lib/admin/stories";
import { getProductById } from "@/lib/data/catalogue";
import { createServiceClient } from "@/lib/supabase/admin";

export interface ReviewState {
  error?: string;
  message?: string;
}

type Intent = "save" | "approve" | "unpublish" | "reject";

/** Compare text ignoring case, quote marks and spacing. */
const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[“”"‘’'«»]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export async function reviewStory(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const admin = await requireAdmin();
  const supabase = createServiceClient();

  const id = String(formData.get("id") ?? "");
  const intent = String(formData.get("intent") ?? "save") as Intent;

  const { data: story } = await supabase
    .from("client_stories")
    .select("id, status, story, client_story_media (id, type)")
    .eq("id", id)
    .neq("status", "uploading")
    .maybeSingle();
  if (!story) return { error: "This story no longer exists." };
  if (story.status === "rejected") return { error: "Rejected stories can't be changed." };

  const wasPublished = story.status === "approved";

  if (intent === "reject") {
    await deleteStoryMedia(id);
    await supabase
      .from("client_stories")
      .update({ status: "rejected", reviewed_at: new Date().toISOString(), reviewed_by: admin.id })
      .eq("id", id);
    if (wasPublished) {
      revalidatePath("/");
      revalidatePath("/testimonials");
    }
    revalidatePath("/admin", "layout");
    redirect("/admin/stories");
  }

  // ---- Presentation edits. Their words (`story`) are never changed here.
  const productId = String(formData.get("productId") ?? "") || null;
  if (productId && !(await getProductById(productId))) {
    return { error: "Choose a piece from the catalogue." };
  }

  const occasion = String(formData.get("occasion") ?? "").trim() || null;
  if (occasion && occasion.length > 60) return { error: "Keep the occasion under 60 characters." };

  const quote = String(formData.get("quote") ?? "").trim() || null;
  if (quote) {
    if (quote.length > 200) return { error: "Keep the quote under 200 characters." };
    if (!normalise(story.story).includes(normalise(quote))) {
      return {
        error:
          "The quote must be their own words — pick a sentence from their story rather than rewriting it.",
      };
    }
  }

  const items = story.client_story_media as { id: string; type: string }[];
  const mediaIds = items.map((m) => m.id);
  const images = new Set(items.filter((m) => m.type === "image").map((m) => m.id));
  const hidden = new Set(formData.getAll("hidden").map(String));
  const order = (mediaId: string) => Number(formData.get(`order:${mediaId}`) ?? 0) || 0;
  const visible = mediaIds.filter((m) => !hidden.has(m));

  const nextStatus =
    intent === "approve" ? "approved" : intent === "unpublish" ? "pending" : story.status;

  const visibleImages = visible.filter((m) => images.has(m));
  if (nextStatus === "approved" && visibleImages.length === 0) {
    return { error: "Show at least one photo before publishing." };
  }

  // The cover is always a photo — a video can't be a card thumbnail.
  let cover = String(formData.get("cover") ?? "");
  if (!visibleImages.includes(cover)) {
    cover = [...visibleImages].sort((a, b) => order(a) - order(b))[0] ?? "";
  }

  for (const mediaId of mediaIds) {
    const { error } = await supabase
      .from("client_story_media")
      .update({ hidden: hidden.has(mediaId), is_cover: mediaId === cover, sort_order: order(mediaId) })
      .eq("id", mediaId)
      .eq("story_id", id);
    if (error) return { error: "Couldn't save the photo settings — try again." };
  }

  const reviewed =
    nextStatus !== story.status
      ? { reviewed_at: new Date().toISOString(), reviewed_by: admin.id }
      : {};
  const { error } = await supabase
    .from("client_stories")
    .update({ product_id: productId, occasion, quote, status: nextStatus, ...reviewed })
    .eq("id", id);
  if (error) return { error: "Couldn't save the story — try again." };

  try {
    await syncStoryMedia(id);
  } catch (e) {
    console.error("[admin] media sync failed", e);
    return { error: "Saved, but the photos couldn't be moved — try publishing again." };
  }

  if (wasPublished || nextStatus === "approved") {
    revalidatePath("/");
    revalidatePath("/testimonials");
  }
  revalidatePath("/admin", "layout");

  return {
    message:
      intent === "approve"
        ? "Published — it's now live in Testimonials on the homepage."
        : intent === "unpublish"
          ? "Unpublished — it's back in Pending and no longer on the site."
          : "Changes saved.",
  };
}
