import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { teamMembers } from "@/db/schema";
import { asc } from "drizzle-orm";
import { requireRole, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const rows = await db.select().from(teamMembers).orderBy(asc(teamMembers.sortOrder));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["admin", "editor"]);
    const body = await req.json();
    const [row] = await db.insert(teamMembers).values(body).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
