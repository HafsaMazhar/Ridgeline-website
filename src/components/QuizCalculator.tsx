"use client";

import { useState, useTransition } from "react";

interface FieldOption { label: string; value: string; }
interface CalcField { id: number; label: string; fieldKey: string; options: FieldOption[]; defaultValue: string | null; }
interface Outcome { id: number; conditionKey: string; resultHeadline: string | null; resultCopy: string | null; }

export default function QuizCalculator({ calculatorId, fields }: { calculatorId: number; fields: CalcField[] }) {
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.fieldKey, f.defaultValue ?? f.options[0]?.value ?? ""]))
  );
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [isPending, startTransition] = useTransition();

  function seeResult() {
    startTransition(async () => {
      const res = await fetch(`/api/calculators/${calculatorId}/compute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: Object.values(answers) }),
      });
      const json = await res.json();
      if (res.ok) setOutcome(json.data.outcome);
    });
  }

  return (
    <div>
      <div className="p-8 rounded-3xl border mb-5" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
        {fields.map((f, i) => (
          <div key={f.id} className="py-5" style={{ borderBottom: i < fields.length - 1 ? "1px solid var(--line)" : "none" }}>
            <div className="mono text-[11px] uppercase tracking-wide mb-2" style={{ color: "var(--solar-dark)" }}>Question {i + 1} of {fields.length}</div>
            <div className="text-[16px] font-semibold mb-3.5">{f.label}</div>
            <div className="flex flex-col gap-2">
              {f.options.map((o) => {
                const selected = answers[f.fieldKey] === o.value;
                return (
                  <button
                    key={o.value}
                    onClick={() => setAnswers((a) => ({ ...a, [f.fieldKey]: o.value }))}
                    className="flex items-center gap-2.5 px-3.5 py-3 rounded-lg border text-left text-[13.5px]"
                    style={{
                      borderColor: selected ? "var(--solar-dark)" : "var(--line)",
                      background: selected ? "var(--solar-light)" : "transparent",
                      fontWeight: selected ? 600 : 400,
                    }}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border flex-shrink-0" style={{ borderColor: selected ? "var(--solar-dark)" : "var(--text-soft)", background: selected ? "var(--solar-dark)" : "transparent" }} />
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <button onClick={seeResult} disabled={isPending} className="w-full mt-5 py-3.5 rounded-lg font-semibold text-[15px] disabled:opacity-60" style={{ background: "var(--ink)", color: "#fff" }}>
          {isPending ? "Checking…" : "See my result"}
        </button>
      </div>

      {outcome && (
        <div className="p-8 rounded-3xl border text-center" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
          <h2 className="text-[26px] mb-3">{outcome.resultHeadline}</h2>
          <p className="text-[14px] max-w-md mx-auto" style={{ color: "var(--text-soft)" }}>{outcome.resultCopy}</p>
        </div>
      )}
    </div>
  );
}
