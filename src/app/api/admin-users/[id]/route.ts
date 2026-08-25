import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId, ApiError } from "@/lib/api-helpers";

const SAFE_COLUMNS = {
  id: adminUsers.id, name: adminUsers.name, email: adminUsers.email,
  role: adminUsers.role, createdAt: adminUsers.createdAt,
};

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin"]);
    const id = parseId((await params).id);
    const [row] = await db.select(SAFE_COLUMNS).from(adminUsers).where(eq(adminUsers.id, id)).limit(1);
    if (!row) throw new ApiError("Not found", 404);
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin"]);
    const id = parseId((await params).id);
    const body = await req.json();
    // never allow passwordHash to be set through this generic endpoint — that needs a
    // dedicated "reset password" flow with its own hashing step, not a raw field passthrough.
    delete body.passwordHash;
    const [row] = await db.update(adminUsers).set(body).where(eq(adminUsers.id, id)).returning(SAFE_COLUMNS);
    if (!row) throw new ApiError("Not found", 404);
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["admin"]);
    const id = parseId((await params).id);
    await db.delete(adminUsers).where(eq(adminUsers.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
