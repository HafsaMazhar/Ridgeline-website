import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { pageBlocks } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId } from "@/lib/api-helpers";

// Locked block library from spec Step 3 — the page builder only accepts these types.
export const BLOCK_TYPES = [
  "Hero", "BentoGrid", "CalculatorLibraryGrid", "ArticleFeed", "RankedComparisonList",
  "CalculatorEmbed", "TeamGrid", "LocalStatsBlock", "CostBenchmarkTable", "FAQAccordion",
  "CTABanner", "AffiliateCTA", "AdSlot", "Byline",
] as const;

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const pageId = parseId((await params).id);
    const rows = await db.select().from(pageBlocks)
      .where(eq(pageBlocks.pageId, pageId))
      .orderBy(asc(pageBlocks.sortOrder));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin", "editor"]);
    const pageId = parseId((await params).id);
    const body = await req.json();
    if (!BLOCK_TYPES.includes(body.blockType)) {
      return NextResponse.json({ error: `blockType must be one of: ${BLOCK_TYPES.join(", ")}` }, { status: 400 });
    }
    const [row] = await db.insert(pageBlocks).values({ ...body, pageId }).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

// Bulk reorder + update — drag-and-drop from the page builder sends the whole ordered list.
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin", "editor"]);
    await parseId((await params).id);
    const { blocks } = await req.json();
    const updated = [];
    for (const [index, b] of (blocks as Array<Record<string, unknown> & { id: number }>).entries()) {
      const [row] = await db.update(pageBlocks)
        .set({ ...b, sortOrder: index })
        .where(eq(pageBlocks.id, b.id)).returning();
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
    const { blockId } = await req.json();
    await db.delete(pageBlocks).where(eq(pageBlocks.id, blockId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
