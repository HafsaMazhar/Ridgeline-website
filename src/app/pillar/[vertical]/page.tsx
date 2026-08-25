import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { pillarPages, pillarTopics, verticals, calculators, guides } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ vertical: string }> }) {
  const { vertical: verticalSlug } = await params;
  const [vertical] = await db.select().from(verticals).where(eq(verticals.slug, verticalSlug)).limit(1);
  if (!vertical) return {};
  const [pillar] = await db.select().from(pillarPages).where(eq(pillarPages.verticalId, vertical.id)).limit(1);
  return { title: pillar?.metaTitle || `${vertical.name} — Ridgeline`, description: pillar?.metaDescription };
}

export default async function PillarPage({ params }: { params: Promise<{ vertical: string }> }) {
  const { vertical: verticalSlug } = await params;
  const [vertical] = await db.select().from(verticals).where(eq(verticals.slug, verticalSlug)).limit(1);
  if (!vertical) notFound();
  const [pillar] = await db.select().from(pillarPages).where(eq(pillarPages.verticalId, vertical.id)).limit(1);
  if (!pillar || pillar.status !== "published") notFound();

  const [topics, calcs, verticalGuides] = await Promise.all([
    db.select().from(pillarTopics).where(eq(pillarTopics.pillarPageId, pillar.id)).orderBy(asc(pillarTopics.sortOrder)),
    db.select().from(calculators).where(eq(calculators.verticalId, vertical.id)),
    db.select().from(guides).where(eq(guides.verticalId, vertical.id)),
  ]);

  return (
    <>
      <SiteHeader activeVertical={vertical.slug} />
      <div style={{ background: "var(--storm)" }} className="py-16">
        <div className="wrap">
          <h1 className="text-5xl mb-4" style={{ color: "var(--text-inverse)" }}>{pillar.heroHeadline}</h1>
          <p className="max-w-xl text-[15.5px]" style={{ color: "var(--text-inverse-soft)" }}>{pillar.heroSubhead}</p>
        </div>
      </div>

      <div className="wrap py-14">
        {pillar.introCopy && <p className="max-w-2xl text-[15px] mb-12" style={{ color: "var(--text-soft)" }}>{pillar.introCopy}</p>}

        <h2 className="text-2xl mb-6">Service topics</h2>
        <div className="grid md:grid-cols-3 gap-4 mb-14">
          {topics.map((t) => (
            <Link key={t.id} href={t.linkTarget ?? "#"} className="block p-5 rounded-xl border hover:border-[var(--solar)]" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
              <h4 className="text-[15px] font-semibold mb-1">{t.title}</h4>
              <p className="text-[13px]" style={{ color: "var(--text-soft)" }}>{t.description}</p>
            </Link>
          ))}
        </div>

        {calcs.length > 0 && (
          <>
            <h2 className="text-2xl mb-6">Calculators</h2>
            <div className="grid md:grid-cols-3 gap-4 mb-14">
              {calcs.map((c) => (
                <Link key={c.id} href={`/calculators/${c.slug}`} className="block p-5 rounded-xl border hover:border-[var(--solar)]" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
                  <h4 className="text-[15px] font-semibold">{c.name}</h4>
                </Link>
              ))}
            </div>
          </>
        )}

        {verticalGuides.length > 0 && (
          <>
            <h2 className="text-2xl mb-6">Guides</h2>
            <div className="grid md:grid-cols-2 gap-5">
              {verticalGuides.map((g) => (
                <Link key={g.id} href={`/guides/${g.slug}`} className="block p-6 rounded-xl border hover:border-[var(--solar)]" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
                  <h4 className="text-lg mb-1.5">{g.title}</h4>
                  <p className="text-sm" style={{ color: "var(--text-soft)" }}>{g.dek}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
      <SiteFooter />
    </>
  );
}
