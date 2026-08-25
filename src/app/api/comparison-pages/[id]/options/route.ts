import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { comparisonOptions } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const comparisonPageId = parseId((await params).id);
    const rows = await db.select().from(comparisonOptions)
      .where(eq(comparisonOptions.comparisonPageId, comparisonPageId))
      .orderBy(asc(comparisonOptions.sortOrder));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin", "editor"]);
    const comparisonPageId = parseId((await params).id);
    const body = await req.json();
    const [row] = await db.insert(comparisonOptions).values({ ...body, comparisonPageId }).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireRole(["admin", "editor"]);
    const { id, ...rest } = await req.json();
    const [row] = await db.update(comparisonOptions).set(rest).where(eq(comparisonOptions.id, id)).returning();
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireRole(["admin", "editor"]);
    const { optionId } = await req.json();
    await db.delete(comparisonOptions).where(eq(comparisonOptions.id, optionId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
