import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "dev-only-secret");
const COOKIE_NAME = "ridgeline_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type Role = "admin" | "editor" | "writer" | "seo" | "reviewer";

export interface SessionPayload {
  userId: number;
  email: string;
  name: string;
  role: Role;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

// ===== ROLE PERMISSIONS =====
// Mirrors the role logic demonstrated in the admin-console mockup's role switcher.
export const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  editor: "Editorial Director",
  writer: "Writer",
  seo: "SEO Manager",
  reviewer: "Contractor Reviewer",
};

// Panels/modules each role can access (mirrors data-roles in the admin console mockup)
export const PANEL_ROLES: Record<string, Role[]> = {
  dashboard: ["admin", "editor", "writer", "seo", "reviewer"],
  analytics: ["admin", "editor"],
  pages: ["admin", "editor"],
  guides: ["admin", "editor", "writer", "reviewer"],
  pillars: ["admin", "editor"],
  calculators: ["admin", "editor", "reviewer"],
  comparisons: ["admin", "editor"],
  providers: ["admin", "editor"],
  locations: ["admin", "editor", "seo"],
  faqs: ["admin", "editor", "writer"],
  seo: ["admin", "seo"],
  redirects: ["admin", "seo"],
  team: ["admin", "editor"],
  roles: ["admin"],
  leads: ["admin", "editor"],
  ads: ["admin"],
  media: ["admin", "editor", "writer"],
  audit: ["admin"],
  backups: ["admin"],
  settings: ["admin"],
};

export function canAccessPanel(role: Role, panel: string): boolean {
  return PANEL_ROLES[panel]?.includes(role) ?? false;
}

// Can this role publish content, or only draft?
export function canPublish(role: Role): boolean {
  return role === "admin" || role === "editor";
}

// Can this role edit SEO fields (meta/slug/schema)?
export function canEditSeo(role: Role): boolean {
  return role === "admin" || role === "seo";
}

// Can this role edit body content / formulas?
export function canEditContent(role: Role): boolean {
  return role === "admin" || role === "editor" || role === "writer";
}
