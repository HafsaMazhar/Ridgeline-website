import { notFound } from "next/navigation";
import { db } from "@/db";
import { calculators, calculatorFields, calculatorOutcomes, verticals } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AdSlot from "@/components/AdSlot";
import FormCalculator from "@/components/FormCalculator";
import QuizCalculator from "@/components/QuizCalculator";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [calc] = await db.select().from(calculators).where(eq(calculators.slug, slug)).limit(1);
  if (!calc) return {};
  return { title: calc.metaTitle || `${calc.name} — Ridgeline`, description: calc.metaDescription || undefined };
}

export default async function CalculatorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [calc] = await db.select().from(calculators).where(eq(calculators.slug, slug)).limit(1);
  if (!calc || calc.status !== "published") notFound();

  const [vertical, fields, outcomes] = await Promise.all([
    db.select().from(verticals).where(eq(verticals.id, calc.verticalId)).limit(1).then((r) => r[0]),
    db.select().from(calculatorFields).where(eq(calculatorFields.calculatorId, calc.id)).orderBy(asc(calculatorFields.sortOrder)),
    db.select().from(calculatorOutcomes).where(eq(calculatorOutcomes.calculatorId, calc.id)).orderBy(asc(calculatorOutcomes.sortOrder)),
  ]);

  return (
    <>
      <SiteHeader activeVertical={vertical?.slug} />
      <div style={{ background: "var(--storm)" }} className="py-10">
        <div className="wrap-narrow">
          <div className="mono text-xs mb-3.5" style={{ color: "var(--text-inverse-soft)" }}>Ridgeline / {vertical?.name} / {calc.name}</div>
          <span className="mono inline-block text-[11px] uppercase tracking-wide px-3 py-1.5 rounded-full mb-4" style={{ color: "var(--solar)", background: "rgba(226,166,61,0.12)" }}>
            {calc.type === "quiz" ? "Quiz" : "Free calculator"}
          </span>
          <h1 className="text-4xl max-w-xl" style={{ color: "var(--text-inverse)" }}>{calc.name}</h1>
          {calc.introCopy && <p className="mt-3 max-w-lg text-[15px]" style={{ color: "var(--text-inverse-soft)" }}>{calc.introCopy}</p>}
        </div>
      </div>

      <div className="wrap-narrow py-12">
        {calc.type === "quiz" ? (
          <QuizCalculator calculatorId={calc.id} fields={fields.map((f) => ({ ...f, options: f.options as { label: string; value: string }[] }))} />
        ) : (
          <FormCalculator calculatorId={calc.id} ctaLabel={calc.ctaLabel ?? "Compare quotes"} fields={fields.map((f) => ({ ...f, options: f.options as { label: string; value: string }[] }))} />
        )}
        {outcomes.length === 0 && <div className="mt-6"><AdSlot placement="in_feed" /></div>}
      </div>
      <SiteFooter />
    </>
  );
}
