"use client";

import { useEffect, useState } from "react";

interface Option { id: number; name: string; verdictCopy: string | null; specRows: { label: string; value: string }[]; sortOrder: number; }
interface Comparison { id: number; slug: string; title: string; introCopy: string | null; type: string; status: string; }

export default function ComparisonsAdminPanel() {
  const [pages, setPages] = useState<Comparison[]>([]);
  const [editing, setEditing] = useState<Comparison | null>(null);
  const [options, setOptions] = useState<Option[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/comparison-pages");
    const json = await res.json();
    setPages(json.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function select(p: Comparison) {
    setEditing(p);
    setMsg("");
    if (p.type === "option_compare") {
      const res = await fetch(`/api/comparison-pages/${p.id}/options`);
      const json = await res.json();
      setOptions(json.data ?? []);
    } else {
      setOptions([]);
    }
  }

  async function save() {
    if (!editing) return;
    setSaving(true); setMsg("");
    const res = await fetch(`/api/comparison-pages/${editing.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editing),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) { setMsg(json.error ?? "Save failed"); return; }
    setMsg("Saved."); load();
  }

  async function saveOption(o: Option) {
    await fetch(`/api/comparison-pages/${editing!.id}/options`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o),
    });
    setMsg("Option saved.");
  }

  return (
    <div>
      <h1 className="display text-2xl mb-1">Comparisons</h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>{pages.length} comparison pages.</p>

      <div className="grid grid-cols-[280px_1fr] gap-6">
        <div className="space-y-1.5">
          {pages.map((p) => (
            <button key={p.id} onClick={() => select(p)} className="w-full text-left p-3 rounded-lg border text-[13px]"
              style={{ background: editing?.id === p.id ? "var(--solar-light)" : "var(--paper-2)", borderColor: editing?.id === p.id ? "var(--solar-dark)" : "var(--line)" }}>
              <div className="font-semibold">{p.title}</div>
              <div className="mono text-[10.5px] mt-1" style={{ color: "var(--text-soft)" }}>{p.type} · {p.status}</div>
            </button>
          ))}
        </div>

        {editing ? (
          <div className="space-y-6">
            <div className="p-6 rounded-xl border space-y-4" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Title</label>
                <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Intro copy</label>
                <textarea value={editing.introCopy ?? ""} onChange={(e) => setEditing({ ...editing, introCopy: e.target.value })} rows={2} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Status</label>
                <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              {msg && <p className="text-sm" style={{ color: msg.includes("failed") ? "#8a3319" : "var(--moss)" }}>{msg}</p>}
              <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-60" style={{ background: "var(--ink)", color: "#fff" }}>
                {saving ? "Saving…" : "Save page"}
              </button>
            </div>

            {editing.type === "option_compare" && (
              <div>
                <h3 className="text-sm font-semibold mb-3">Options ({options.length})</h3>
                <div className="space-y-3">
                  {options.map((o, i) => (
                    <div key={o.id} className="p-4 rounded-lg border space-y-2" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
                      <input
                        value={o.name}
                        onChange={(e) => setOptions((prev) => prev.map((p, pi) => pi === i ? { ...p, name: e.target.value } : p))}
                        className="w-full px-2.5 py-2 rounded border text-sm font-semibold" style={{ borderColor: "var(--line)" }}
                      />
                      <textarea
                        value={o.verdictCopy ?? ""}
                        onChange={(e) => setOptions((prev) => prev.map((p, pi) => pi === i ? { ...p, verdictCopy: e.target.value } : p))}
                        rows={2} className="w-full px-2.5 py-2 rounded border text-xs" style={{ borderColor: "var(--line)" }}
                      />
                      <button onClick={() => saveOption(o)} className="text-xs font-semibold underline" style={{ color: "var(--sky-dark)" }}>Save this option</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-10 rounded-xl border text-center text-sm" style={{ background: "var(--paper-2)", borderColor: "var(--line)", color: "var(--text-soft)" }}>
            Select a comparison page to edit.
          </div>
        )}
      </div>
    </div>
  );
}
