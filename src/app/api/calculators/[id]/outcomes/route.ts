import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { calculatorOutcomes } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const calculatorId = parseId((await params).id);
    const rows = await db.select().from(calculatorOutcomes)
      .where(eq(calculatorOutcomes.calculatorId, calculatorId))
      .orderBy(asc(calculatorOutcomes.sortOrder));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin", "editor"]);
    const calculatorId = parseId((await params).id);
    const body = await req.json();
    const [row] = await db.insert(calculatorOutcomes).values({ ...body, calculatorId }).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireRole(["admin", "editor"]);
    const { id, ...rest } = await req.json();
    const [row] = await db.update(calculatorOutcomes).set(rest).where(eq(calculatorOutcomes.id, id)).returning();
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireRole(["admin", "editor"]);
    const { outcomeId } = await req.json();
    await db.delete(calculatorOutcomes).where(eq(calculatorOutcomes.id, outcomeId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
