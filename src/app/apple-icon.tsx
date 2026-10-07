import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/* Home-screen icon: the brand's gold "K" on ink, set in the display serif. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const font = await readFile(join(process.cwd(), "src/lib/seo/fonts/InstrumentSerif-Regular.ttf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#111111",
          color: "#b08d57",
          fontFamily: "Instrument Serif",
          fontSize: 150,
          lineHeight: 1,
          paddingBottom: 10,
        }}
      >
        K
      </div>
    ),
    { ...size, fonts: [{ name: "Instrument Serif", data: font, style: "normal", weight: 400 }] },
  );
}
