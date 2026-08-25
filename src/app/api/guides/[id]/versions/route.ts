import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { contentVersions } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { handleApiError, parseId } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const guideId = parseId((await params).id);
    const rows = await db.select().from(contentVersions)
      .where(and(eq(contentVersions.ownerType, "guide"), eq(contentVersions.ownerId, guideId)))
      .orderBy(desc(contentVersions.createdAt))
      .limit(5);
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
