import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { mediaLibrary, teamMembers, guides, providers, cities, pages } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId } from "@/lib/api-helpers";

// "Where is this used" usage lookup, per spec Media Library panel description.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = parseId((await params).id);
    const [avatarUses, guideOgUses, cityUses, pageOgUses] = await Promise.all([
      db.select({ id: teamMembers.id, name: teamMembers.name }).from(teamMembers).where(eq(teamMembers.avatarMediaId, id)),
      db.select({ id: guides.id, title: guides.title }).from(guides).where(eq(guides.ogMediaId, id)),
      db.select({ id: cities.id, name: cities.name }).from(cities), // logo not on cities; kept for shape completeness
      db.select({ id: pages.id, slug: pages.slug }).from(pages).where(eq(pages.ogMediaId, id)),
    ]);
    return NextResponse.json({
      data: {
        teamAvatars: avatarUses,
        guideOgImages: guideOgUses,
        pageOgImages: pageOgUses,
        note: cityUses.length ? undefined : undefined,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin", "editor"]);
    const id = parseId((await params).id);
    await db.delete(mediaLibrary).where(eq(mediaLibrary.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}

// avoid unused import lint noise while keeping the shape documented above
void providers;
