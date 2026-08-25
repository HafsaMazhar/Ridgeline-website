import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { costBenchmarkRows } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const calculatorId = parseId((await params).id);
    const rows = await db.select().from(costBenchmarkRows)
      .where(eq(costBenchmarkRows.calculatorId, calculatorId))
      .orderBy(asc(costBenchmarkRows.sortOrder));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin", "editor", "reviewer"]);
    const calculatorId = parseId((await params).id);
    const body = await req.json();
    const [row] = await db.insert(costBenchmarkRows).values({ ...body, calculatorId }).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireRole(["admin", "editor", "reviewer"]);
    const { id, ...rest } = await req.json();
    const [row] = await db.update(costBenchmarkRows).set(rest).where(eq(costBenchmarkRows.id, id)).returning();
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireRole(["admin", "editor"]);
    const { rowId } = await req.json();
    await db.delete(costBenchmarkRows).where(eq(costBenchmarkRows.id, rowId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
