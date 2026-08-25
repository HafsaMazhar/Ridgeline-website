import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { calculators, calculatorOutcomes } from "@/db/schema";
import { eq } from "drizzle-orm";
import { handleApiError, parseId, ApiError } from "@/lib/api-helpers";
import { computeFormCalculator, resolveQuizOutcome, FormFormula } from "@/lib/calc-engine";

// POST /api/calculators/:id/compute — public-facing, runs the (placeholder) pricing formula.
// Body for form calculators: { inputs: { fieldKey: value, ... } }
// Body for quiz calculators: { answers: ["value1","value2",...] }
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = parseId((await params).id);
    const [calc] = await db.select().from(calculators).where(eq(calculators.id, id)).limit(1);
    if (!calc) throw new ApiError("Calculator not found", 404);

    const body = await req.json().catch(() => ({}));

    if (calc.type === "quiz") {
      const outcomes = await db.select().from(calculatorOutcomes).where(eq(calculatorOutcomes.calculatorId, id));
      const answers: string[] = body.answers ?? [];
      const outcome = resolveQuizOutcome(outcomes, answers);
      return NextResponse.json({
        data: {
          type: "quiz",
          outcome,
          isPlaceholder: true,
        },
      });
    }

    const formula = calc.formula as unknown as FormFormula;
    if (!formula || !("base" in formula)) {
      return NextResponse.json({
        error: "No formula configured for this calculator yet. An admin needs to set pricing assumptions in the Calculators panel.",
      }, { status: 422 });
    }

    const result = computeFormCalculator(formula, body.inputs ?? {});
    return NextResponse.json({ data: { type: "form", ...result } });
  } catch (err) {
    return handleApiError(err);
  }
}
