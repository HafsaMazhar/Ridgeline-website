import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { calculatorFields } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const calculatorId = parseId((await params).id);
    const rows = await db.select().from(calculatorFields)
      .where(eq(calculatorFields.calculatorId, calculatorId))
      .orderBy(asc(calculatorFields.sortOrder));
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
    const [row] = await db.insert(calculatorFields).values({ ...body, calculatorId }).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireRole(["admin", "editor"]);
    const { id, ...rest } = await req.json();
    const [row] = await db.update(calculatorFields).set(rest).where(eq(calculatorFields.id, id)).returning();
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireRole(["admin", "editor"]);
    const { fieldId } = await req.json();
    await db.delete(calculatorFields).where(eq(calculatorFields.id, fieldId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
