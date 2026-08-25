import Link from "next/link";
import { db } from "@/db";
import { guides, calculators, comparisonPages, verticals, teamMembers } from "@/db/schema";
import { desc, eq, asc } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AdSlot from "@/components/AdSlot";

export const revalidate = 60; // ISR per spec Step 4 Performance requirement

export default async function HomePage() {
  const [verticalRows, recentGuides, recentCalcs, recentComparisons, team] = await Promise.all([
    db.select().from(verticals),
    db.select().from(guides).where(eq(guides.status, "published")).orderBy(desc(guides.publishedAt)).limit(4),
    db.select().from(calculators).where(eq(calculators.status, "published")).limit(6),
    db.select().from(comparisonPages).where(eq(comparisonPages.status, "published")).limit(3),
    db.select().from(teamMembers).orderBy(asc(teamMembers.sortOrder)).limit(4),
  ]);

  return (
    <>
      <SiteHeader />

      <section className="py-20" style={{ background: "var(--storm)", color: "var(--text-inverse)" }}>
        <div className="wrap">
          <span className="mono inline-block text-[11px] uppercase tracking-widest px-3 py-1.5 rounded-full mb-5" style={{ color: "var(--solar)", background: "rgba(226,166,61,0.12)" }}>
            Free calculators · editorial cost guides
          </span>
          <h1 className="text-5xl max-w-2xl mb-4" style={{ color: "var(--text-inverse)" }}>
            Real numbers before the sales pitch.
          </h1>
          <p className="max-w-xl text-[15.5px]" style={{ color: "var(--text-inverse-soft)" }}>
            Roofing, spray foam removal and solar — cost guides and calculators built by editors, reviewed by licensed contractors, with no lead-gen strings attached.
          </p>
        </div>
      </section>

      <section className="wrap py-16">
        <h2 className="text-2xl mb-8">Every topic, covered</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {verticalRows.map((v) => (
            <Link key={v.id} href={`/pillar/${v.slug}`} className="block p-7 rounded-2xl border transition-colors hover:border-[var(--solar)]" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
              <h3 className="text-xl mb-2">{v.name}</h3>
              <p className="text-sm" style={{ color: "var(--text-soft)" }}>Cost guides, calculators and comparisons for {v.name.toLowerCase()}.</p>
            </Link>
          ))}
          {verticalRows.length === 0 && (
            <p style={{ color: "var(--text-soft)" }}>No verticals seeded yet — add some from the admin dashboard.</p>
          )}
        </div>
      </section>

      <div className="wrap"><AdSlot placement="post_scroll" /></div>

      <section className="wrap py-16">
        <h2 className="text-2xl mb-8">Free calculators</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {recentCalcs.map((c) => (
            <Link key={c.id} href={`/calculators/${c.slug}`} className="block p-5 rounded-xl border hover:border-[var(--solar)]" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
              <h4 className="text-[15px] font-semibold mb-1">{c.name}</h4>
              <p className="text-[13px]" style={{ color: "var(--text-soft)" }}>{c.introCopy?.slice(0, 90) ?? "Free calculator"}</p>
            </Link>
          ))}
          {recentCalcs.length === 0 && <p style={{ color: "var(--text-soft)" }}>No calculators published yet.</p>}
        </div>
      </section>

      <section className="wrap py-16">
        <h2 className="text-2xl mb-8">Guides &amp; cost breakdowns</h2>
        <div className="grid md:grid-cols-2 gap-5">
          {recentGuides.map((g) => (
            <Link key={g.id} href={`/guides/${g.slug}`} className="block p-6 rounded-xl border hover:border-[var(--solar)]" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
              <h4 className="text-lg mb-1.5">{g.title}</h4>
              <p className="text-sm" style={{ color: "var(--text-soft)" }}>{g.dek}</p>
            </Link>
          ))}
          {recentGuides.length === 0 && <p style={{ color: "var(--text-soft)" }}>No guides published yet.</p>}
        </div>
      </section>

      {recentComparisons.length > 0 && (
        <section className="wrap py-16">
          <h2 className="text-2xl mb-8">Compare your options</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {recentComparisons.map((c) => (
              <Link key={c.id} href={`/compare/${c.slug}`} className="block p-5 rounded-xl border hover:border-[var(--solar)]" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
                <h4 className="text-[15px] font-semibold">{c.title}</h4>
              </Link>
            ))}
          </div>
        </section>
      )}

      {team.length > 0 && (
        <section className="wrap py-16">
          <h2 className="text-2xl mb-8">Who writes this</h2>
          <div className="grid md:grid-cols-4 gap-5">
            {team.map((t) => (
              <div key={t.id} className="p-5 rounded-xl border" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
                <div className="w-11 h-11 rounded-full mb-3" style={{ background: "var(--sky-light)" }} />
                <h4 className="text-[14.5px] font-semibold">{t.name}</h4>
                <p className="text-[12.5px]" style={{ color: "var(--text-soft)" }}>{t.roleTitle}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <SiteFooter />
    </>
  );
}
