"use client";

import { useEffect, useState } from "react";

interface Calc {
  id: number; slug: string; name: string; type: string; introCopy: string | null;
  status: string; formula: Record<string, unknown>;
}
interface Field { id: number; label: string; fieldKey: string; fieldType: string; }

export default function CalculatorsAdminPanel() {
  const [calcs, setCalcs] = useState<Calc[]>([]);
  const [editing, setEditing] = useState<Calc | null>(null);
  const [formulaText, setFormulaText] = useState("");
  const [fields, setFields] = useState<Field[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/calculators");
    const json = await res.json();
    setCalcs(json.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function selectCalc(c: Calc) {
    setEditing(c);
    setFormulaText(JSON.stringify(c.formula, null, 2));
    setMsg("");
    const res = await fetch(`/api/calculators/${c.id}/fields`);
    const json = await res.json();
    setFields(json.data ?? []);
  }

  async function save() {
    if (!editing) return;
    let parsedFormula: Record<string, unknown>;
    try {
      parsedFormula = JSON.parse(formulaText);
    } catch {
      setMsg("Formula isn't valid JSON.");
      return;
    }
    setSaving(true);
    setMsg("");
    const res = await fetch(`/api/calculators/${editing.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...editing, formula: parsedFormula }),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) { setMsg(json.error ?? "Save failed"); return; }
    setMsg("Saved.");
    load();
  }

  return (
    <div>
      <h1 className="display text-2xl mb-1">Calculators</h1>
      <p className="text-sm mb-2" style={{ color: "var(--text-soft)" }}>{calcs.length} calculators.</p>
      <p className="text-[12.5px] mb-6 p-3 rounded-lg" style={{ background: "var(--solar-light)", color: "var(--solar-dark)" }}>
        ⚠ Every formula is a placeholder (Gap G3 in the spec) — real contractor pricing assumptions still need review before production use.
      </p>

      <div className="grid grid-cols-[280px_1fr] gap-6">
        <div className="space-y-1.5">
          {calcs.map((c) => (
            <button
              key={c.id}
              onClick={() => selectCalc(c)}
              className="w-full text-left p-3 rounded-lg border text-[13px]"
              style={{ background: editing?.id === c.id ? "var(--solar-light)" : "var(--paper-2)", borderColor: editing?.id === c.id ? "var(--solar-dark)" : "var(--line)" }}
            >
              <div className="font-semibold">{c.name}</div>
              <div className="mono text-[10.5px] mt-1" style={{ color: "var(--text-soft)" }}>{c.type} · {c.status}</div>
            </button>
          ))}
        </div>

        {editing ? (
          <div className="p-6 rounded-xl border space-y-4" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Name</label>
              <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Intro copy</label>
              <input value={editing.introCopy ?? ""} onChange={(e) => setEditing({ ...editing, introCopy: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Status</label>
              <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            {editing.type === "form" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>
                  Formula config (JSON) — base, perUnit multipliers, optionMultipliers, rangeSpread
                </label>
                <textarea value={formulaText} onChange={(e) => setFormulaText(e.target.value)} rows={12} className="w-full px-3 py-2.5 rounded-lg border text-xs font-mono" style={{ borderColor: "var(--line)" }} />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Fields (read-only preview)</label>
              <div className="text-xs space-y-1">
                {fields.map((f) => <div key={f.id} style={{ color: "var(--text-soft)" }}>• {f.label} <span className="mono">({f.fieldKey}, {f.fieldType})</span></div>)}
              </div>
            </div>

            {msg && <p className="text-sm" style={{ color: msg === "Saved." ? "var(--moss)" : "#8a3319" }}>{msg}</p>}
            <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-60" style={{ background: "var(--ink)", color: "#fff" }}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        ) : (
          <div className="p-10 rounded-xl border text-center text-sm" style={{ background: "var(--paper-2)", borderColor: "var(--line)", color: "var(--text-soft)" }}>
            Select a calculator to edit.
          </div>
        )}
      </div>
    </div>
  );
}
