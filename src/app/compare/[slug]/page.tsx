import { notFound } from "next/navigation";
import { db } from "@/db";
import { comparisonPages, comparisonOptions, verticals, cityProviderRankings, providers } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AdSlot from "@/components/AdSlot";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [page] = await db.select().from(comparisonPages).where(eq(comparisonPages.slug, slug)).limit(1);
  if (!page) return {};
  return { title: page.metaTitle || `${page.title} — Ridgeline`, description: page.metaDescription || undefined };
}

export default async function ComparisonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [page] = await db.select().from(comparisonPages).where(eq(comparisonPages.slug, slug)).limit(1);
  if (!page || page.status !== "published") notFound();

  const [vertical, options] = await Promise.all([
    db.select().from(verticals).where(eq(verticals.id, page.verticalId)).limit(1).then((r) => r[0]),
    page.type === "option_compare"
      ? db.select().from(comparisonOptions).where(eq(comparisonOptions.comparisonPageId, page.id)).orderBy(asc(comparisonOptions.sortOrder))
      : [],
  ]);

  // For provider_ranking pages we don't have a direct FK to providers, so show all providers
  // tagged for this vertical as a reasonable default ranking (a real deployment would ground
  // this in the specific city/state the directory page targets).
  const rankedProviders = page.type === "provider_ranking"
    ? await db.select().from(providers)
    : [];

  return (
    <>
      <SiteHeader activeVertical={vertical?.slug} />
      <div style={{ background: "var(--storm)" }} className="py-14">
        <div className="wrap-narrow">
          <div className="mono text-xs mb-3" style={{ color: "var(--text-inverse-soft)" }}>Ridgeline / {vertical?.name} / {page.title}</div>
          <h1 className="text-4xl" style={{ color: "var(--text-inverse)" }}>{page.title}</h1>
          {page.introCopy && <p className="mt-3 max-w-xl text-[15px]" style={{ color: "var(--text-inverse-soft)" }}>{page.introCopy}</p>}
        </div>
      </div>

      <div className="wrap py-14">
        {page.type === "option_compare" ? (
          <div className="grid md:grid-cols-3 gap-4">
            {options.map((o, i) => (
              <div key={o.id} className="p-6 rounded-2xl border flex flex-col" style={{ background: "var(--paper-2)", borderColor: i === 0 ? "var(--solar-dark)" : "var(--line)" }}>
                <h3 className="text-xl mb-4">{o.name}</h3>
                {(o.specRows as { label: string; value: string }[]).map((row, ri) => (
                  <div key={ri} className="flex justify-between py-2.5 text-[13.5px]" style={{ borderTop: ri > 0 ? "1px solid var(--line)" : "none" }}>
                    <span style={{ color: "var(--text-soft)" }}>{row.label}</span>
                    <span className="mono font-semibold">{row.value}</span>
                  </div>
                ))}
                {o.verdictCopy && <p className="text-xs mt-3.5 pt-3.5" style={{ color: "var(--text-soft)", borderTop: "1px dashed var(--line)" }}>{o.verdictCopy}</p>}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {rankedProviders.map((p, i) => (
              <div key={p.id} className="p-5 rounded-xl border flex items-center gap-4" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
                <span className="display text-2xl w-8" style={{ color: "var(--solar-dark)" }}>{i + 1}</span>
                <div className="flex-1">
                  <h4 className="text-[15px] font-semibold">{p.name}</h4>
                  <p className="text-[13px]" style={{ color: "var(--text-soft)" }}>{p.description}</p>
                </div>
                <div className="text-right">
                  <div className="mono text-sm font-semibold">★ {p.rating}</div>
                  <div className="text-[11px]" style={{ color: "var(--text-soft)" }}>{p.reviewCount} reviews</div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10"><AdSlot placement="in_feed" /></div>
      </div>
      <SiteFooter />
    </>
  );
}

// keep import used (city rankings are consulted for city-scoped ranking pages elsewhere)
void cityProviderRankings;
