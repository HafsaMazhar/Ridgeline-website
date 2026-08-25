import Link from "next/link";
import { db } from "@/db";
import { calculators, verticals } from "@/db/schema";
import { eq } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const revalidate = 60;
export const metadata = { title: "Tools & Calculators — Ridgeline" };

export default async function CalculatorsIndex() {
  const [calcs, verticalRows] = await Promise.all([
    db.select().from(calculators).where(eq(calculators.status, "published")),
    db.select().from(verticals),
  ]);
  const verticalMap = new Map(verticalRows.map((v) => [v.id, v.name]));

  return (
    <>
      <SiteHeader />
      <div style={{ background: "var(--storm)" }} className="py-14">
        <div className="wrap">
          <h1 className="text-4xl" style={{ color: "var(--text-inverse)" }}>Tools &amp; Calculators</h1>
          <p className="mt-3 max-w-lg text-[15px]" style={{ color: "var(--text-inverse-soft)" }}>Every free calculator and quiz on Ridgeline, in one place.</p>
        </div>
      </div>
      <div className="wrap py-14 grid md:grid-cols-3 gap-4">
        {calcs.map((c) => (
          <Link key={c.id} href={`/calculators/${c.slug}`} className="block p-5 rounded-xl border hover:border-[var(--solar)]" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
            <div className="mono text-[10.5px] uppercase tracking-wide mb-2" style={{ color: "var(--text-soft)" }}>{verticalMap.get(c.verticalId)} · {c.type === "quiz" ? "Quiz" : "Calculator"}</div>
            <h4 className="text-[15px] font-semibold mb-1">{c.name}</h4>
            <p className="text-[13px]" style={{ color: "var(--text-soft)" }}>{c.introCopy}</p>
          </Link>
        ))}
      </div>
      <SiteFooter />
    </>
  );
}
