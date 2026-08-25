import { db } from "@/db";
import { navItems, footerItems, adSlots } from "@/db/schema";
import { asc } from "drizzle-orm";

export async function getNavItems() {
  return db.select().from(navItems).orderBy(asc(navItems.sortOrder));
}

export async function getFooterItems() {
  const rows = await db.select().from(footerItems).orderBy(asc(footerItems.sortOrder));
  const grouped = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = row.groupLabel ?? "Other";
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(row);
  }
  return grouped;
}

export async function getAdSlot(placementKey: string) {
  const rows = await db.select().from(adSlots);
  return rows.find((r) => r.placementKey === placementKey) ?? null;
}
