import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { mediaLibrary } from "@/db/schema";
import { desc } from "drizzle-orm";
import { requireRole, handleApiError, ApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const rows = await db.select().from(mediaLibrary).orderBy(desc(mediaLibrary.createdAt));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

// NOTE: real S3/Supabase Storage + WebP auto-conversion is out of scope for this sandbox
// build (no object storage credentials configured — see README "Known gaps"). This route
// accepts an already-hosted fileUrl (or data: URL for quick local testing) and enforces the
// required alt-text field from spec Step 2.3.
export async function POST(req: NextRequest) {
  try {
    const session = await requireRole(["admin", "editor", "writer"]);
    const { fileUrl, altText } = await req.json();
    if (!fileUrl || !altText) {
      throw new ApiError("fileUrl and altText are both required", 400);
    }
    const [row] = await db.insert(mediaLibrary).values({
      fileUrl,
      webpUrl: fileUrl, // placeholder — real pipeline would generate a converted asset
      altText,
      uploadedBy: session.userId,
    }).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
