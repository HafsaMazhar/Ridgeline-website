/**
 * Calculator pricing engine.
 *
 * IMPORTANT — Gap G3 from the CMS spec: none of the 22 calculator mockups shipped with
 * real pricing formulas, ZIP-to-cost-multiplier tables, or branching logic. Every number
 * below is a reasonable-looking PLACEHOLDER derived from the static example numbers shown
 * in the mockups, not verified real-world contractor pricing. It exists so the admin
 * dashboard + public calculators are fully wired and functional end-to-end. Before this
 * goes to production, an admin should review/replace the `formula` JSON on each
 * `calculators` row (via the Calculators panel) with real assumptions from the client or
 * contractor reviewers.
 */

export interface FormFormula {
  kind: "form";
  base: number;
  // Adds base * multiplier for the selected option of a select-type field
  optionMultipliers?: Record<string, Record<string, number>>;
  // Adds perUnit[fieldKey] * numericValue for slider/number fields
  perUnit?: Record<string, number>;
  // ZIP code cost-of-living multiplier bucket, applied multiplicatively at the end.
  // Simple placeholder: first digit of ZIP maps to a regional multiplier.
  zipField?: string;
  zipMultipliers?: Record<string, number>; // keyed by first ZIP digit "0".."9"
  // +/- spread applied to produce a low/high range
  rangeSpread: number;
  resultUnitLabel?: string;
}

export interface QuizFormula {
  kind: "quiz";
  // Each outcome's conditionKey is matched against a joined string of the user's answers,
  // e.g. "rigid|cream_yellow|no_compress" — first outcome whose conditionKey's tokens are
  // all present in the answer set wins; falls back to the first outcome.
}

export type CalculatorFormula = FormFormula | QuizFormula | Record<string, never>;

export interface ComputeInput {
  [fieldKey: string]: string | number;
}

export interface ComputeResult {
  low: number;
  high: number;
  mid: number;
  unitLabel?: string;
  assumptions: Record<string, string | number>;
  isPlaceholder: true;
}

export function computeFormCalculator(formula: FormFormula, input: ComputeInput): ComputeResult {
  let amount = formula.base;
  const assumptions: Record<string, string | number> = {};

  if (formula.optionMultipliers) {
    for (const [fieldKey, optionMap] of Object.entries(formula.optionMultipliers)) {
      const selected = input[fieldKey];
      if (selected != null && optionMap[String(selected)] != null) {
        amount *= optionMap[String(selected)];
        assumptions[fieldKey] = selected;
      }
    }
  }

  if (formula.perUnit) {
    for (const [fieldKey, multiplier] of Object.entries(formula.perUnit)) {
      const raw = input[fieldKey];
      const numeric = typeof raw === "number" ? raw : parseFloat(String(raw ?? "0"));
      if (!Number.isNaN(numeric)) {
        amount += numeric * multiplier;
        assumptions[fieldKey] = numeric;
      }
    }
  }

  if (formula.zipField && formula.zipMultipliers) {
    const zip = String(input[formula.zipField] ?? "");
    const firstDigit = zip.trim()[0];
    const zipMult = firstDigit ? formula.zipMultipliers[firstDigit] : undefined;
    if (zipMult) {
      amount *= zipMult;
      assumptions[formula.zipField] = zip;
    }
  }

  const spread = formula.rangeSpread ?? 0.15;
  return {
    low: Math.round(amount * (1 - spread)),
    high: Math.round(amount * (1 + spread)),
    mid: Math.round(amount),
    unitLabel: formula.resultUnitLabel,
    assumptions,
    isPlaceholder: true,
  };
}

export interface QuizOutcome {
  id: number;
  conditionKey: string;
  resultHeadline: string | null;
  resultCopy: string | null;
}

export function resolveQuizOutcome(outcomes: QuizOutcome[], answers: string[]): QuizOutcome | null {
  if (outcomes.length === 0) return null;
  const answerSet = new Set(answers.map((a) => a.toLowerCase().trim()));
  for (const outcome of outcomes) {
    const tokens = outcome.conditionKey.toLowerCase().split("|").map((t) => t.trim());
    if (tokens.every((t) => answerSet.has(t))) {
      return outcome;
    }
  }
  return outcomes[0];
}
