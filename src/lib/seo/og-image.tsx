import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { SITE_NAME, SITE_TAGLINE, absoluteUrl } from "@/lib/seo/config";

/*
 * Share-image renderer (1200×630). Every `opengraph-image.tsx` in the app is
 * a thin wrapper around renderOgImage(), so the look lives in one place and a
 * new product or collection gets its card with no manual work.
 *
 * Cost control: the source photo is downscaled and re-encoded once, the
 * result is cached with the route (statically generated, regenerated when an
 * admin saves via revalidatePath), and a missing or unreadable photo degrades
 * to a type-only card instead of failing.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const INK = "#111111";
const IVORY = "#f4f1eb";
const GOLD = "#b08d57";
const PHOTO_WIDTH = 520;
// Warm studio plate the product photography is shot against.
const STUDIO = "radial-gradient(110% 85% at 50% 18%, #c4b39c 0%, #9a8670 42%, #5b4a3b 100%)";

export interface OgImageInput {
  /** Small caps line above the title, e.g. the collection name. */
  eyebrow?: string;
  title: string;
  /** Absolute URL, or a site-relative path under /public. */
  imageUrl?: string;
  /** Transparent cut-out: shown whole on the studio plate instead of cropped to fill. */
  cutout?: boolean;
}

let fontPromise: Promise<Buffer> | undefined;
const loadFont = () =>
  (fontPromise ??= readFile(join(process.cwd(), "src/lib/seo/fonts/InstrumentSerif-Regular.ttf")));

/**
 * Fetch the photo and return a PNG data URI sized for the card. Satori can't
 * read WebP (what the catalogue stores), so everything is normalised here.
 */
async function loadPhoto(imageUrl: string, cutout: boolean): Promise<string | undefined> {
  try {
    let bytes: Buffer;
    if (imageUrl.startsWith("/")) {
      bytes = await readFile(join(process.cwd(), "public", imageUrl));
    } else {
      const res = await fetch(absoluteUrl(imageUrl), { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return undefined;
      bytes = Buffer.from(await res.arrayBuffer());
    }
    const png = await sharp(bytes)
      .resize({
        width: PHOTO_WIDTH * 2,
        height: OG_SIZE.height * 2,
        fit: cutout ? "inside" : "cover",
        position: "top",
      })
      .png({ compressionLevel: 9 })
      .toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch (error) {
    console.warn("[og-image] photo unavailable, rendering type-only card", imageUrl, error);
    return undefined;
  }
}

/** Largest font size (px) at which a title still sits within ~3 lines. */
function titleSize(title: string, hasPhoto: boolean) {
  const budget = hasPhoto ? 11 : 20; // characters per line at the base size
  const n = title.length;
  if (n <= budget) return 104;
  if (n <= budget * 2) return 84;
  return 64;
}

export async function renderOgImage({ eyebrow, title, imageUrl, cutout = false }: OgImageInput) {
  const [font, photo] = await Promise.all([
    loadFont(),
    imageUrl ? loadPhoto(imageUrl, cutout) : undefined,
  ]);
  const showPhoto = Boolean(photo);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: INK,
          color: IVORY,
          fontFamily: "Instrument Serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: "64px 64px 56px",
            borderLeft: `6px solid ${GOLD}`,
          }}
        >
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 8, color: GOLD }}>
            {(eyebrow ?? SITE_TAGLINE).toUpperCase()}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: titleSize(title, showPhoto),
              lineHeight: 1.02,
              letterSpacing: -1,
            }}
          >
            {title}
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 44, letterSpacing: 8 }}>{SITE_NAME}</div>
            <div style={{ display: "flex", fontSize: 24, letterSpacing: 6, opacity: 0.6, marginTop: 6 }}>
              {SITE_TAGLINE.toUpperCase()}
            </div>
          </div>
        </div>

        {showPhoto && (
          <div
            style={{
              display: "flex",
              width: PHOTO_WIDTH,
              height: "100%",
              background: STUDIO,
              alignItems: "flex-end",
              justifyContent: "center",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- rendered to a bitmap, not HTML */}
            <img
              src={photo}
              width={PHOTO_WIDTH}
              height={OG_SIZE.height}
              style={{ objectFit: cutout ? "contain" : "cover", objectPosition: cutout ? "bottom" : "top" }}
            />
          </div>
        )}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [{ name: "Instrument Serif", data: font, style: "normal", weight: 400 }],
    },
  );
}
