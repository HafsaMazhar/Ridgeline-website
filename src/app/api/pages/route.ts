import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { pages } from "@/db/schema";
import { requireRole, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const rows = await db.select().from(pages);
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["admin","editor"]);
    const body = await req.json();
    const [row] = await db.insert(pages).values(body).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
