import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cityProviderRankings, providers } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const cityId = parseId((await params).id);
    const rows = await db.select({
      id: cityProviderRankings.id,
      cityId: cityProviderRankings.cityId,
      providerId: cityProviderRankings.providerId,
      rankPosition: cityProviderRankings.rankPosition,
      badgeLabel: cityProviderRankings.badgeLabel,
      provider: providers,
    }).from(cityProviderRankings)
      .innerJoin(providers, eq(cityProviderRankings.providerId, providers.id))
      .where(eq(cityProviderRankings.cityId, cityId))
      .orderBy(asc(cityProviderRankings.rankPosition));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin", "editor"]);
    const cityId = parseId((await params).id);
    const body = await req.json();
    const [row] = await db.insert(cityProviderRankings).values({ ...body, cityId }).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  // Drag-to-reorder: expects { rankings: [{id, rankPosition, badgeLabel?}, ...] }
  try {
    await requireRole(["admin", "editor"]);
    const { rankings } = await req.json();
    const updated = [];
    for (const r of rankings as Array<{ id: number; rankPosition: number; badgeLabel?: string }>) {
      const [row] = await db.update(cityProviderRankings)
        .set({ rankPosition: r.rankPosition, badgeLabel: r.badgeLabel })
        .where(eq(cityProviderRankings.id, r.id)).returning();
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
    const { rankingId } = await req.json();
    await db.delete(cityProviderRankings).where(eq(cityProviderRankings.id, rankingId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
