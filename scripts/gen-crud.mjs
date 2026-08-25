// One-off codegen for repetitive CRUD route.ts files.
// Run: node scripts/gen-crud.mjs
import fs from "fs";
import path from "path";

const APP_API = path.join(process.cwd(), "src/app/api");

const entities = [
  { urlPath: "verticals", table: "verticals", roles: ["admin"], orderBy: null },
  { urlPath: "providers", table: "providers", roles: ["admin", "editor"], orderBy: null },
  { urlPath: "cities", table: "cities", roles: ["admin", "editor", "seo"], orderBy: null },
  { urlPath: "pillar-pages", table: "pillarPages", roles: ["admin", "editor"], orderBy: null },
  { urlPath: "comparison-pages", table: "comparisonPages", roles: ["admin", "editor"], orderBy: null },
  { urlPath: "guides", table: "guides", roles: ["admin", "editor", "writer"], orderBy: null },
  { urlPath: "calculators", table: "calculators", roles: ["admin", "editor"], orderBy: null },
  { urlPath: "pages", table: "pages", roles: ["admin", "editor"], orderBy: null },
  { urlPath: "admin-users", table: "adminUsers", roles: ["admin"], orderBy: null },
];

function collectionTemplate({ table, roles }) {
  return `import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ${table} } from "@/db/schema";
import { requireRole, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const rows = await db.select().from(${table});
    return NextResponse.json({ data: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(${JSON.stringify(roles)});
    const body = await req.json();
    const [row] = await db.insert(${table}).values(body).returning();
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
`;
}

function itemTemplate({ table, roles }) {
  return `import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ${table} } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireRole, handleApiError, parseId, ApiError } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = parseId((await params).id);
    const [row] = await db.select().from(${table}).where(eq(${table}.id, id)).limit(1);
    if (!row) throw new ApiError("Not found", 404);
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(${JSON.stringify(roles)});
    const id = parseId((await params).id);
    const body = await req.json();
    const updatePayload: Record<string, unknown> = { ...body };
    if ("updatedAt" in ${table}) updatePayload.updatedAt = new Date();
    const [row] = await db.update(${table}).set(updatePayload).where(eq(${table}.id, id)).returning();
    if (!row) throw new ApiError("Not found", 404);
    return NextResponse.json({ data: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(${JSON.stringify(roles)});
    const id = parseId((await params).id);
    await db.delete(${table}).where(eq(${table}.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
`;
}

for (const ent of entities) {
  const dir = path.join(APP_API, ent.urlPath);
  const idDir = path.join(dir, "[id]");
  fs.mkdirSync(idDir, { recursive: true });
  fs.writeFileSync(path.join(dir, "route.ts"), collectionTemplate(ent));
  fs.writeFileSync(path.join(idDir, "route.ts"), itemTemplate(ent));
  console.log("generated", ent.urlPath);
}
