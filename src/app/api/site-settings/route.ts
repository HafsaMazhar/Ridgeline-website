import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireRole, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const rows = await db.select().from(siteSettings);
    const asObject = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return NextResponse.json({ data: asObject });
  } catch (err) {
    return handleApiError(err);
  }
}

// Body: { key: value, key2: value2, ... } — upserts each key.
export async function PUT(req: NextRequest) {
  try {
    await requireRole(["admin"]);
    const updates: Record<string, string> = await req.json();
    for (const [key, value] of Object.entries(updates)) {
      const [existing] = await db.select().from(siteSettings).where(eq(siteSettings.key, key)).limit(1);
      if (existing) {
        await db.update(siteSettings).set({ value }).where(eq(siteSettings.key, key));
      } else {
        await db.insert(siteSettings).values({ key, value });
      }
    }
    const rows = await db.select().from(siteSettings);
    return NextResponse.json({ data: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
  } catch (err) {
    return handleApiError(err);
  }
}
