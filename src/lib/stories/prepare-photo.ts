"use client";

/** Longest edge after resizing — plenty for a full-screen story. */
const DEFAULT_MAX_EDGE = 2000;

export interface PreparedPhoto {
  blob: Blob;
  contentType: "image/webp" | "image/jpeg";
  width: number;
  height: number;
  /** Corners are see-through — a cut-out garment rather than a full photo. */
  transparent: boolean;
}

/**
 * Resizes and re-encodes a photo in the browser before upload. Redrawing
 * through a canvas also strips all metadata — including the GPS location
 * phones embed, which can reveal a client's home. WebP keeps transparency,
 * so cut-out garment photos survive intact.
 */
export async function preparePhoto(
  file: File,
  { maxEdge = DEFAULT_MAX_EDGE }: { maxEdge?: number } = {},
): Promise<PreparedPhoto> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const transparent = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
  ].some(([x, y]) => context.getImageData(x, y, 1, 1).data[3] < 250);

  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

  // Browsers without WebP encoding hand back PNG — fall back to JPEG then.
  const webp = await encode("image/webp", 0.85);
  if (webp?.type === "image/webp") {
    return { blob: webp, contentType: "image/webp", width, height, transparent };
  }
  const jpeg = await encode("image/jpeg", 0.88);
  if (!jpeg) throw new Error("Could not process this photo.");
  return { blob: jpeg, contentType: "image/jpeg", width, height, transparent: false };
}
