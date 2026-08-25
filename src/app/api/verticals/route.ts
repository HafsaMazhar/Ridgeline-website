import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { verticals } from "@/db/schema";
import { requireRole, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const rows = await db.select().from(verticals);
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["admin"]);
    const body = await req.json();
    const [row] = await db.insert(verticals).values(body).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
