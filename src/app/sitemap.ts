import { MetadataRoute } from "next";
import { db } from "@/db";
import { guides, calculators, comparisonPages, cities, pillarPages, verticals } from "@/db/schema";
import { eq } from "drizzle-orm";

const BASE_URL = process.env.SITE_URL || "https://ridgeline.co";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [guideRows, calcRows, compareRows, cityRows, pillarRows] = await Promise.all([
    db.select({ slug: guides.slug, updatedAt: guides.updatedAt }).from(guides).where(eq(guides.status, "published")),
    db.select({ slug: calculators.slug, updatedAt: calculators.updatedAt }).from(calculators).where(eq(calculators.status, "published")),
    db.select({ slug: comparisonPages.slug, updatedAt: comparisonPages.updatedAt }).from(comparisonPages).where(eq(comparisonPages.status, "published")),
    db.select({ slug: cities.slug }).from(cities).where(eq(cities.status, "published")),
    db.select({ id: pillarPages.id, verticalId: pillarPages.verticalId, updatedAt: pillarPages.updatedAt }).from(pillarPages).where(eq(pillarPages.status, "published")),
  ]);

  const verticalRows = await db.select().from(verticals);
  const verticalMap = new Map(verticalRows.map((v) => [v.id, v.slug]));

  const staticRoutes = ["", "/about", "/contact", "/team", "/privacy-policy", "/terms-of-use", "/affiliate-disclosure", "/editorial-policy"];

  return [
    ...staticRoutes.map((path) => ({ url: `${BASE_URL}${path}`, lastModified: new Date() })),
    ...guideRows.map((g) => ({ url: `${BASE_URL}/guides/${g.slug}`, lastModified: g.updatedAt ?? new Date() })),
    ...calcRows.map((c) => ({ url: `${BASE_URL}/calculators/${c.slug}`, lastModified: c.updatedAt ?? new Date() })),
    ...compareRows.map((c) => ({ url: `${BASE_URL}/compare/${c.slug}`, lastModified: c.updatedAt ?? new Date() })),
    ...cityRows.map((c) => ({ url: `${BASE_URL}/cities/${c.slug}`, lastModified: new Date() })),
    ...pillarRows.map((p) => ({ url: `${BASE_URL}/${verticalMap.get(p.verticalId) ?? ""}`, lastModified: p.updatedAt ?? new Date() })),
  ];
}
