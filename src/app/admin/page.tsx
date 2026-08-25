import { db } from "@/db";
import { guides, calculators, comparisonPages, cities, leads, teamMembers } from "@/db/schema";
import { eq } from "drizzle-orm";

export default async function AdminHome() {
  const [guideCount, calcCount, comparisonCount, cityCount, unhandledLeads, teamCount] = await Promise.all([
    db.select().from(guides).then((r) => r.length),
    db.select().from(calculators).then((r) => r.length),
    db.select().from(comparisonPages).then((r) => r.length),
    db.select().from(cities).then((r) => r.length),
    db.select().from(leads).where(eq(leads.handled, false)).then((r) => r.length),
    db.select().from(teamMembers).then((r) => r.length),
  ]);

  const stats = [
    { label: "Guides", value: guideCount, href: "/admin/guides" },
    { label: "Calculators", value: calcCount, href: "/admin/calculators" },
    { label: "Comparison pages", value: comparisonCount, href: "/admin/comparisons" },
    { label: "Cities", value: cityCount, href: "/admin/cities" },
    { label: "Team members", value: teamCount, href: "/admin/team" },
    { label: "Unhandled leads", value: unhandledLeads, href: "/admin/leads" },
  ];

  return (
    <div>
      <h1 className="display text-2xl mb-1">Good morning</h1>
      <p className="text-sm mb-8" style={{ color: "var(--text-soft)" }}>Here&apos;s what&apos;s in the CMS right now.</p>
      <div className="grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <a key={s.label} href={s.href} className="p-6 rounded-xl border block" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
            <div className="display text-3xl font-semibold">{s.value}</div>
            <div className="text-[13px] mt-1" style={{ color: "var(--text-soft)" }}>{s.label}</div>
          </a>
        ))}
      </div>
    </div>
  );
}
