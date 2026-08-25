import { notFound } from "next/navigation";
import { db } from "@/db";
import { cities, cityProviderRankings, providers } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AdSlot from "@/components/AdSlot";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [city] = await db.select().from(cities).where(eq(cities.slug, slug)).limit(1);
  if (!city) return {};
  return { title: city.metaTitle || `${city.name} — Ridgeline`, description: city.metaDescription || undefined };
}

export default async function CityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [city] = await db.select().from(cities).where(eq(cities.slug, slug)).limit(1);
  if (!city || city.status !== "published") notFound();

  const rankings = await db.select({
    id: cityProviderRankings.id, rankPosition: cityProviderRankings.rankPosition, badgeLabel: cityProviderRankings.badgeLabel, provider: providers,
  }).from(cityProviderRankings)
    .innerJoin(providers, eq(cityProviderRankings.providerId, providers.id))
    .where(eq(cityProviderRankings.cityId, city.id))
    .orderBy(asc(cityProviderRankings.rankPosition));

  return (
    <>
      <SiteHeader />
      <div style={{ background: "var(--storm)" }} className="py-14">
        <div className="wrap-narrow">
          <div className="mono text-xs mb-3" style={{ color: "var(--text-inverse-soft)" }}>Ridgeline / {city.state} / {city.name}</div>
          <h1 className="text-4xl" style={{ color: "var(--text-inverse)" }}>Costs in {city.name}{city.stateParentSlug ? `, ${city.state}` : ""}</h1>
        </div>
      </div>

      <div className="wrap-narrow py-12">
        <div className="grid sm:grid-cols-2 gap-4 mb-10">
          {(city.atAGlanceStats as { label: string; value: string }[]).map((s, i) => (
            <div key={i} className="p-5 rounded-xl border" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
              <div className="text-[12px] uppercase tracking-wide mb-1" style={{ color: "var(--text-soft)" }}>{s.label}</div>
              <div className="display text-2xl font-semibold">{s.value}</div>
            </div>
          ))}
        </div>

        {city.localEditorialCopy && <p className="text-[15px] mb-10" style={{ color: "var(--text-soft)" }}>{city.localEditorialCopy}</p>}

        {rankings.length > 0 && (
          <>
            <h2 className="text-2xl mb-5">Top-rated local pros</h2>
            <div className="space-y-3 mb-10">
              {rankings.map((r) => (
                <div key={r.id} className="p-5 rounded-xl border flex items-center gap-4" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
                  <span className="display text-2xl w-8" style={{ color: "var(--solar-dark)" }}>{r.rankPosition}</span>
                  <div className="flex-1">
                    <h4 className="text-[15px] font-semibold">{r.provider.name}</h4>
                    <p className="text-[13px]" style={{ color: "var(--text-soft)" }}>{r.provider.description}</p>
                  </div>
                  {r.badgeLabel && <span className="mono text-[11px] px-2.5 py-1 rounded-full" style={{ background: "var(--solar-light)", color: "var(--solar-dark)" }}>{r.badgeLabel}</span>}
                </div>
              ))}
            </div>
          </>
        )}

        <AdSlot placement="in_feed" />
      </div>
      <SiteFooter />
    </>
  );
}
