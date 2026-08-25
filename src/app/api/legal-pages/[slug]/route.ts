import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { legalPages, contentVersions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireRole, handleApiError, ApiError } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const [row] = await db.select().from(legalPages).where(eq(legalPages.slug, slug)).limit(1);
    if (!row) throw new ApiError("Not found", 404);
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

// Compliance requirement from spec Step 4: version history so we can show what a policy
// said on a given date, even though this is otherwise a single-instance rich-text page.
export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const session = await requireRole(["admin", "editor"]);
    const { slug } = await params;
    const [existing] = await db.select().from(legalPages).where(eq(legalPages.slug, slug)).limit(1);
    const body = await req.json();

    if (existing) {
      await db.insert(contentVersions).values({
        ownerType: "legal_page",
        ownerId: existing.id,
        snapshot: existing as unknown as Record<string, unknown>,
        editedBy: session.userId,
      });
      const [row] = await db.update(legalPages).set({ ...body, updatedAt: new Date() }).where(eq(legalPages.slug, slug)).returning();
      return NextResponse.json({ data: row });
    } else {
      const [row] = await db.insert(legalPages).values({ slug, ...body }).returning();
      return NextResponse.json({ data: row }, { status: 201 });
    }
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  // Not typically exposed in the UI (legal pages are single-instance & required), but included
  // for API completeness / admin cleanup during content migration.
  try {
    await requireRole(["admin"]);
    const { slug } = await params;
    await db.delete(legalPages).where(eq(legalPages.slug, slug));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
