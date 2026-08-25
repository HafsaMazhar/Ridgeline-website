import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { teamMembers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId, ApiError } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = parseId((await params).id);
    const [row] = await db.select().from(teamMembers).where(eq(teamMembers.id, id)).limit(1);
    if (!row) throw new ApiError("Not found", 404);
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin", "editor"]);
    const id = parseId((await params).id);
    const body = await req.json();
    const [row] = await db.update(teamMembers).set({ ...body, updatedAt: new Date() }).where(eq(teamMembers.id, id)).returning();
    if (!row) throw new ApiError("Not found", 404);
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin", "editor"]);
    const id = parseId((await params).id);
    await db.delete(teamMembers).where(eq(teamMembers.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
