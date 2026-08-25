import Link from "next/link";
import { db } from "@/db";
import { guides } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const revalidate = 60;
export const metadata = { title: "Guides — Ridgeline" };

export default async function GuidesIndex() {
  const rows = await db.select().from(guides).where(eq(guides.status, "published")).orderBy(desc(guides.publishedAt));
  return (
    <>
      <SiteHeader />
      <div style={{ background: "var(--storm)" }} className="py-14">
        <div className="wrap">
          <h1 className="text-4xl" style={{ color: "var(--text-inverse)" }}>Guides</h1>
        </div>
      </div>
      <div className="wrap py-14 grid md:grid-cols-2 gap-5">
        {rows.map((g) => (
          <Link key={g.id} href={`/guides/${g.slug}`} className="block p-6 rounded-xl border hover:border-[var(--solar)]" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
            <h4 className="text-lg mb-1.5">{g.title}</h4>
            <p className="text-sm" style={{ color: "var(--text-soft)" }}>{g.dek}</p>
          </Link>
        ))}
      </div>
      <SiteFooter />
    </>
  );
}
