import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { requireRole, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    // admin-only, and never select passwordHash
    await requireRole(["admin"]);
    const rows = await db.select({
      id: adminUsers.id, name: adminUsers.name, email: adminUsers.email,
      role: adminUsers.role, createdAt: adminUsers.createdAt,
    }).from(adminUsers);
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["admin"]);
    const body = await req.json();
    const [row] = await db.insert(adminUsers).values(body).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
