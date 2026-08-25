import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { guides, contentVersions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId, ApiError } from "@/lib/api-helpers";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string; versionId: string }> }) {
  try {
    const session = await requireRole(["admin", "editor"]);
    const { id, versionId } = await params;
    const guideId = parseId(id);
    const vId = parseId(versionId);

    const [version] = await db.select().from(contentVersions).where(eq(contentVersions.id, vId)).limit(1);
    if (!version || version.ownerId !== guideId || version.ownerType !== "guide") {
      throw new ApiError("Version not found for this guide", 404);
    }

    // Snapshot current state before rolling back, so rollback itself is reversible.
    const [current] = await db.select().from(guides).where(eq(guides.id, guideId)).limit(1);
    if (current) {
      await db.insert(contentVersions).values({
        ownerType: "guide",
        ownerId: guideId,
        snapshot: current as unknown as Record<string, unknown>,
        editedBy: session.userId,
      });
    }

    const snapshot = version.snapshot as Record<string, unknown>;
    delete snapshot.id; // never overwrite primary key
    // Timestamp columns come back out of JSONB as ISO strings, not Date objects — convert
    // them explicitly, or Drizzle's pg date handling throws (value.toISOString is not a function).
    if (typeof snapshot.publishedAt === "string") snapshot.publishedAt = new Date(snapshot.publishedAt);
    delete snapshot.updatedAt; // always set fresh below, never restored from the snapshot
    const [row] = await db.update(guides).set({ ...snapshot, updatedAt: new Date() }).where(eq(guides.id, guideId)).returning();
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}
