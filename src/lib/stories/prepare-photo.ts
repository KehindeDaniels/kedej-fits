"use client";

/** Longest edge after resizing — plenty for a full-screen story. */
const MAX_EDGE = 2000;

export interface PreparedPhoto {
  blob: Blob;
  contentType: "image/webp" | "image/jpeg";
  width: number;
  height: number;
}

/**
 * Resizes and re-encodes a photo in the browser before upload. Redrawing
 * through a canvas also strips all metadata — including the GPS location
 * phones embed, which can reveal a client's home.
 */
export async function preparePhoto(file: File): Promise<PreparedPhoto> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

  // Browsers without WebP encoding hand back PNG — fall back to JPEG then.
  const webp = await encode("image/webp", 0.85);
  if (webp?.type === "image/webp") {
    return { blob: webp, contentType: "image/webp", width, height };
  }
  const jpeg = await encode("image/jpeg", 0.88);
  if (!jpeg) throw new Error("Could not process this photo.");
  return { blob: jpeg, contentType: "image/jpeg", width, height };
}
