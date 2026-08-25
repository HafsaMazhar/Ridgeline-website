import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { footerItems } from "@/db/schema";
import { asc } from "drizzle-orm";
import { requireRole, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const rows = await db.select().from(footerItems).orderBy(asc(footerItems.sortOrder));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireRole(["admin", "editor"]);
    const { items } = await req.json();
    await db.delete(footerItems);
    if (items?.length) {
      await db.insert(footerItems).values(
        items.map((it: Record<string, unknown>, i: number) => ({ ...it, sortOrder: i }))
      );
    }
    const rows = await db.select().from(footerItems).orderBy(asc(footerItems.sortOrder));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
