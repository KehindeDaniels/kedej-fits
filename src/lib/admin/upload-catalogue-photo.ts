"use client";

import { createCatalogueUpload } from "@/app/admin/(panel)/catalogue-actions";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { CATALOGUE_BUCKET } from "@/lib/supabase/env";
import { preparePhoto } from "@/lib/stories/prepare-photo";

/**
 * Resizes a catalogue photo in the browser (up to 2400px, metadata
 * stripped) and uploads it straight to the `catalogue` bucket through a
 * one-time signed URL issued to the signed-in admin.
 */
export async function uploadCataloguePhoto(file: File, folder: "products" | "collections") {
  const prepared = await preparePhoto(file, { maxEdge: 2400 });
  const upload = await createCatalogueUpload({ folder, contentType: prepared.contentType });
  if (!upload.ok) throw new Error(upload.error);

  const { error } = await createBrowserSupabase()
    .storage.from(CATALOGUE_BUCKET)
    .uploadToSignedUrl(upload.path, upload.token, prepared.blob, {
      contentType: prepared.contentType,
    });
  if (error) throw error;

  return {
    path: upload.path,
    width: prepared.width,
    height: prepared.height,
    transparent: prepared.transparent,
  };
}
