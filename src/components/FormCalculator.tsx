"use client";

import { useState, useTransition } from "react";

interface FieldOption { label: string; value: string; }
interface CalcField {
  id: number; label: string; fieldKey: string; fieldType: string;
  options: FieldOption[]; min: number | null; max: number | null; step: number | null; defaultValue: string | null;
}
interface ComputeResult {
  low: number; high: number; mid: number; unitLabel?: string; assumptions: Record<string, string | number>;
}

export default function FormCalculator({ calculatorId, fields, ctaLabel }: { calculatorId: number; fields: CalcField[]; ctaLabel: string }) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.fieldKey, f.defaultValue ?? ""]))
  );
  const [result, setResult] = useState<ComputeResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function recalc() {
    startTransition(async () => {
      setError(null);
      try {
        const res = await fetch(`/api/calculators/${calculatorId}/compute`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ inputs: values }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "Something went wrong");
          setResult(null);
          return;
        }
        setResult(json.data);
      } catch {
        setError("Couldn't reach the calculator service.");
      }
    });
  }

  const isDollar = !result?.unitLabel || result.unitLabel === "$";

  return (
    <div>
      <div className="p-8 rounded-3xl border mb-5" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
        <h2 className="text-[19px] mb-1">Your project</h2>
        <p className="text-[13px] mb-6" style={{ color: "var(--text-soft)" }}>Updates instantly — no email or sign-up required.</p>

        <div className="grid gap-5" style={{ gridTemplateColumns: fields.length > 1 ? "1fr 1fr" : "1fr" }}>
          {fields.map((f) => (
            <div key={f.id}>
              <label className="block text-[12.5px] font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--text-soft)" }}>{f.label}</label>
              {f.fieldType === "select" ? (
                <select
                  className="w-full px-3.5 py-3 rounded-lg border text-sm"
                  style={{ borderColor: "var(--line)", background: "var(--paper)" }}
                  value={values[f.fieldKey]}
                  onChange={(e) => setValues((v) => ({ ...v, [f.fieldKey]: e.target.value }))}
                >
                  {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <div>
                  <div className="flex items-baseline gap-1.5 mb-2">
                    <span className="display text-2xl font-semibold">{values[f.fieldKey]}</span>
                  </div>
                  <input
                    type="range"
                    min={f.min ?? 0}
                    max={f.max ?? 100}
                    step={f.step ?? 1}
                    value={values[f.fieldKey]}
                    onChange={(e) => setValues((v) => ({ ...v, [f.fieldKey]: e.target.value }))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-[11px] mono mt-1.5" style={{ color: "#9AA5AD" }}>
                    <span>{f.min}</span><span>{f.max}</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={recalc}
          disabled={isPending}
          className="w-full mt-6 py-3.5 rounded-lg font-semibold text-[15px] disabled:opacity-60"
          style={{ background: "var(--ink)", color: "#fff" }}
        >
          {isPending ? "Calculating…" : "Recalculate estimate"}
        </button>
        <p className="text-[11.5px] text-center mt-3" style={{ color: "#9AA5AD" }}>Updates instantly · placeholder assumptions, see disclosure below</p>
      </div>

      {error && (
        <div className="p-5 rounded-xl mb-5 text-sm" style={{ background: "var(--rust-light, #F4DED4)", color: "#8a3319" }}>{error}</div>
      )}

      {result && (
        <div className="p-8 rounded-3xl border mb-5 text-center" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
          <div className="flex items-center justify-center gap-2 mb-5">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--moss)" }} />
            <span className="mono text-[11.5px] uppercase tracking-wide" style={{ color: "var(--text-soft)" }}>Result · updates live</span>
          </div>
          <div className="text-[12.5px] uppercase tracking-wide mb-2" style={{ color: "var(--text-soft)" }}>Estimated range</div>
          <div className="flex items-baseline justify-center gap-2.5">
            <span className="display text-4xl font-semibold">{isDollar ? `$${result.low.toLocaleString()}` : result.low.toLocaleString()}</span>
            <span style={{ color: "var(--text-soft)" }}>–</span>
            <span className="display text-4xl font-semibold">{isDollar ? `$${result.high.toLocaleString()}` : result.high.toLocaleString()}</span>
            {!isDollar && <span className="text-lg" style={{ color: "var(--text-soft)" }}>{result.unitLabel}</span>}
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-6">
            {Object.entries(result.assumptions).map(([k, v]) => (
              <span key={k} className="mono text-[11.5px] px-3 py-1.5 rounded-full" style={{ background: "var(--sky-light)", color: "var(--sky-dark)" }}>{k}: {String(v)}</span>
            ))}
          </div>
        </div>
      )}

      <div className="p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4 mb-4" style={{ background: "var(--sky-light)" }}>
        <div>
          <h4 className="text-[16px]" style={{ color: "var(--sky-dark)" }}>Want real quotes?</h4>
          <p className="text-[13px] mt-1" style={{ color: "var(--sky-dark)", opacity: 0.85 }}>Compare vetted pros who can quote your exact project.</p>
        </div>
        <button className="px-5 py-3 rounded-lg font-bold text-sm whitespace-nowrap" style={{ background: "var(--sky-dark)", color: "#fff" }}>{ctaLabel} →</button>
      </div>
      <p className="text-[11px]" style={{ color: "#9AA5AD" }}>
        This estimate uses placeholder pricing assumptions configured by our editorial team, calibrated to typical national ranges — not a quote. Ridgeline may earn a commission on quote requests; see our affiliate disclosure.
      </p>
    </div>
  );
}
