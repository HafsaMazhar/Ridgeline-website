import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { guides, contentVersions } from "@/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId, ApiError } from "@/lib/api-helpers";

// Snapshot the current row into content_versions, keeping only the last 5 per spec ("Versioning").
async function snapshotAndPrune(guideId: number, editedBy: number | undefined, snapshot: Record<string, unknown>) {
  await db.insert(contentVersions).values({
    ownerType: "guide",
    ownerId: guideId,
    snapshot,
    editedBy,
  });
  const versions = await db.select().from(contentVersions)
    .where(and(eq(contentVersions.ownerType, "guide"), eq(contentVersions.ownerId, guideId)))
    .orderBy(asc(contentVersions.createdAt));
  if (versions.length > 5) {
    const toDelete = versions.slice(0, versions.length - 5);
    for (const v of toDelete) {
      await db.delete(contentVersions).where(eq(contentVersions.id, v.id));
    }
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = parseId((await params).id);
    const [row] = await db.select().from(guides).where(eq(guides.id, id)).limit(1);
    if (!row) throw new ApiError("Not found", 404);
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireRole(["admin", "editor", "writer"]);
    const id = parseId((await params).id);
    const [existing] = await db.select().from(guides).where(eq(guides.id, id)).limit(1);
    if (!existing) throw new ApiError("Not found", 404);

    const body = await req.json();
    // Writers can only edit their own guides, and cannot publish (mirrors admin-console role hints).
    if (session.role === "writer") {
      if (existing.authorId !== session.userId) throw new ApiError("Writers can only edit their own guides", 403);
      if (body.status && body.status !== "draft") throw new ApiError("Writers cannot publish — needs Editorial/Admin sign-off", 403);
    }

    await snapshotAndPrune(id, session.userId, existing as unknown as Record<string, unknown>);

    const updatePayload: Record<string, unknown> = { ...body, updatedAt: new Date() };
    const [row] = await db.update(guides).set(updatePayload).where(eq(guides.id, id)).returning();
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin","editor","writer"]);
    const id = parseId((await params).id);
    await db.delete(guides).where(eq(guides.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
