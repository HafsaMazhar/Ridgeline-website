import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { pillarTopics } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const pillarPageId = parseId((await params).id);
    const rows = await db.select().from(pillarTopics)
      .where(eq(pillarTopics.pillarPageId, pillarPageId))
      .orderBy(asc(pillarTopics.sortOrder));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin", "editor"]);
    const pillarPageId = parseId((await params).id);
    const body = await req.json();
    const [row] = await db.insert(pillarTopics).values({ ...body, pillarPageId }).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  // Bulk reorder/update — expects { topics: [{id, ...fields}] }
  try {
    await requireRole(["admin", "editor"]);
    await parseId((await params).id);
    const { topics } = await req.json();
    const updated = [];
    for (const t of topics as Array<Record<string, unknown> & { id: number }>) {
      const [row] = await db.update(pillarTopics).set(t).where(eq(pillarTopics.id, t.id)).returning();
      updated.push(row);
    }
    return NextResponse.json({ data: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireRole(["admin", "editor"]);
    const { topicId } = await req.json();
    await db.delete(pillarTopics).where(eq(pillarTopics.id, topicId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
