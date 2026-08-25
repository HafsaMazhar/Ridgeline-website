import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { adSlots } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireRole, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const rows = await db.select().from(adSlots);
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

// Upsert by placementKey — the Ad Slots panel has exactly 4 fixed placement configs.
export async function PUT(req: NextRequest) {
  try {
    await requireRole(["admin"]);
    const { placementKey, adNetworkTag, imageMediaId, enabled } = await req.json();
    const [existing] = await db.select().from(adSlots).where(eq(adSlots.placementKey, placementKey)).limit(1);
    let row;
    if (existing) {
      [row] = await db.update(adSlots).set({ adNetworkTag, imageMediaId, enabled }).where(eq(adSlots.placementKey, placementKey)).returning();
    } else {
      [row] = await db.insert(adSlots).values({ placementKey, adNetworkTag, imageMediaId, enabled }).returning();
    }
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}
