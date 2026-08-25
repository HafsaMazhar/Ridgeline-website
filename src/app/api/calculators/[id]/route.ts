import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { calculators } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId, ApiError } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = parseId((await params).id);
    const [row] = await db.select().from(calculators).where(eq(calculators.id, id)).limit(1);
    if (!row) throw new ApiError("Not found", 404);
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin","editor"]);
    const id = parseId((await params).id);
    const body = await req.json();
    const updatePayload: Record<string, unknown> = { ...body };
    if ("updatedAt" in calculators) updatePayload.updatedAt = new Date();
    const [row] = await db.update(calculators).set(updatePayload).where(eq(calculators.id, id)).returning();
    if (!row) throw new ApiError("Not found", 404);
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin","editor"]);
    const id = parseId((await params).id);
    await db.delete(calculators).where(eq(calculators.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
