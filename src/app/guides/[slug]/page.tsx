import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { guides, teamMembers, faqItems, calculators } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AdSlot from "@/components/AdSlot";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [guide] = await db.select().from(guides).where(eq(guides.slug, slug)).limit(1);
  if (!guide) return {};
  return {
    title: guide.metaTitle || `${guide.title} — Ridgeline`,
    description: guide.metaDescription || guide.dek || undefined,
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [guide] = await db.select().from(guides).where(eq(guides.slug, slug)).limit(1);
  if (!guide || guide.status !== "published") notFound();

  const [reviewer, faqs, embeddedCalc] = await Promise.all([
    guide.reviewedById ? db.select().from(teamMembers).where(eq(teamMembers.id, guide.reviewedById)).limit(1).then((r) => r[0]) : null,
    db.select().from(faqItems).where(and(eq(faqItems.ownerType, "guide"), eq(faqItems.ownerId, guide.id))),
    guide.embeddedCalculatorId ? db.select().from(calculators).where(eq(calculators.id, guide.embeddedCalculatorId)).limit(1).then((r) => r[0]) : null,
  ]);

  return (
    <>
      <SiteHeader />
      <div style={{ background: "var(--storm)" }} className="py-10">
        <div className="wrap-narrow">
          <h1 className="text-4xl mb-3" style={{ color: "var(--text-inverse)" }}>{guide.title}</h1>
          {guide.dek && <p className="text-[15.5px]" style={{ color: "var(--text-inverse-soft)" }}>{guide.dek}</p>}
          <div className="mono text-[12px] mt-4" style={{ color: "var(--text-inverse-soft)" }}>
            {reviewer && <>Reviewed by {reviewer.name} · </>}
            {guide.publishedAt && <>Updated {new Date(guide.updatedAt).toLocaleDateString()} · </>}
            {guide.minRead ?? 5} min read
          </div>
        </div>
      </div>

      <article className="wrap-narrow py-12">
        <div className="prose max-w-none" style={{ color: "var(--ink)" }} dangerouslySetInnerHTML={{ __html: guide.body ?? "" }} />

        {embeddedCalc && (
          <div className="my-10 p-6 rounded-2xl border" style={{ background: "var(--sky-light)", borderColor: "var(--sky)" }}>
            <h3 className="text-lg mb-2" style={{ color: "var(--sky-dark)" }}>Get your own number</h3>
            <p className="text-sm mb-4" style={{ color: "var(--sky-dark)" }}>Use the {embeddedCalc.name} to price your own project.</p>
            <Link href={`/calculators/${embeddedCalc.slug}`} className="inline-block px-5 py-3 rounded-lg font-bold text-sm" style={{ background: "var(--sky-dark)", color: "#fff" }}>
              Open calculator →
            </Link>
          </div>
        )}

        <AdSlot placement="in_feed" />

        {faqs.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl mb-6">Frequently asked questions</h2>
            <div className="space-y-4">
              {faqs.map((f) => (
                <details key={f.id} className="p-5 rounded-xl border" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
                  <summary className="font-semibold cursor-pointer">{f.question}</summary>
                  <p className="mt-2 text-sm" style={{ color: "var(--text-soft)" }}>{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </article>
      <SiteFooter />
    </>
  );
}
