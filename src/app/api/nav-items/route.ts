import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { navItems } from "@/db/schema";
import { asc } from "drizzle-orm";
import { requireRole, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const rows = await db.select().from(navItems).orderBy(asc(navItems.sortOrder));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

// Full replace — the Nav & Footer menu builder sends the complete ordered list each save.
export async function PUT(req: NextRequest) {
  try {
    await requireRole(["admin", "editor"]);
    const { items } = await req.json();
    await db.delete(navItems);
    if (items?.length) {
      await db.insert(navItems).values(
        items.map((it: Record<string, unknown>, i: number) => ({ ...it, sortOrder: i }))
      );
    }
    const rows = await db.select().from(navItems).orderBy(asc(navItems.sortOrder));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
