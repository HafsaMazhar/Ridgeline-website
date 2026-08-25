import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { desc } from "drizzle-orm";
import { requireRole, handleApiError, ApiError } from "@/lib/api-helpers";
import crypto from "crypto";

const REASONS = [
  "Correction to a cost figure or guide",
  "Question about a calculator",
  "Affiliate partner or advertising feedback",
  "Press or partnership inquiry",
  "Privacy request (CCPA / GDPR)",
  "Something else",
];

// crude in-memory rate limit (per-process; fine for dev/demo, swap for Redis in prod)
const rateLimitBucket = new Map<string, number[]>();
function isRateLimited(ipHash: string): boolean {
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 5;
  const hits = (rateLimitBucket.get(ipHash) ?? []).filter((t) => now - t < windowMs);
  hits.push(now);
  rateLimitBucket.set(ipHash, hits);
  return hits.length > maxRequests;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, reason, message, sourcePage, website } = body; // "website" = honeypot field

    if (website) {
      // Honeypot tripped — silently succeed so bots don't learn, per spec's anti-spam requirement.
      return NextResponse.json({ ok: true });
    }
    if (!name || !email || !reason || !message) {
      throw new ApiError("name, email, reason and message are required", 400);
    }
    if (!REASONS.includes(reason)) {
      throw new ApiError("Invalid reason", 400);
    }

    const ip = req.headers.get("x-forwarded-for") ?? "unknown";
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex");
    if (isRateLimited(ipHash)) {
      throw new ApiError("Too many submissions — please try again in a minute", 429);
    }

    const [row] = await db.insert(leads).values({ name, email, reason, message, sourcePage, ipHash }).returning();

    // Email-to-admin is out of scope without SMTP/Resend credentials configured (see README).
    // In production, fire that notification here.

    return NextResponse.json({ data: { id: row.id } }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function GET() {
  try {
    await requireRole(["admin", "editor"]);
    const rows = await db.select().from(leads).orderBy(desc(leads.createdAt));
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
