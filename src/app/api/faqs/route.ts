import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { faqItems } from "@/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { requireRole, handleApiError, ApiError } from "@/lib/api-helpers";

const VALID_OWNER_TYPES = ["guide", "city", "comparison", "pillar", "calculator"] as const;
type OwnerType = (typeof VALID_OWNER_TYPES)[number];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const ownerType = searchParams.get("owner_type");
    const ownerId = searchParams.get("owner_id");
    if (!ownerType || !ownerId) {
      throw new ApiError("owner_type and owner_id query params are required", 400);
    }
    if (!VALID_OWNER_TYPES.includes(ownerType as OwnerType)) {
      throw new ApiError("Invalid owner_type", 400);
    }
    const rows = await db.select().from(faqItems)
      .where(and(eq(faqItems.ownerType, ownerType as OwnerType), eq(faqItems.ownerId, Number(ownerId))))
      .orderBy(asc(faqItems.sortOrder));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["admin", "editor", "writer"]);
    const body = await req.json();
    const [row] = await db.insert(faqItems).values(body).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireRole(["admin", "editor", "writer"]);
    const { id, ...rest } = await req.json();
    const [row] = await db.update(faqItems).set(rest).where(eq(faqItems.id, id)).returning();
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireRole(["admin", "editor", "writer"]);
    const { id } = await req.json();
    await db.delete(faqItems).where(eq(faqItems.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
