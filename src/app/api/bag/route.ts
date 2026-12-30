import { NextResponse, type NextRequest } from "next/server";
import { MAX_BAG_LINES } from "@/lib/bag";
import { getProductCardsByIds, isUuid } from "@/lib/data/catalogue";

/** Current names, photos and prices for the pieces in a bag. Hidden and deleted ones are absent. */
export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "").split(",").filter(isUuid).slice(0, MAX_BAG_LINES);
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  try {
    return NextResponse.json({ items: await getProductCardsByIds(ids) }, { headers });
  } catch {
    // Already logged by the data layer; the bag offers to try again.
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers });
  }
}
