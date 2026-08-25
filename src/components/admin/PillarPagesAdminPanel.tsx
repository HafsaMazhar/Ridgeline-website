"use client";

import { useEffect, useState } from "react";

interface Pillar { id: number; verticalId: number; heroHeadline: string | null; heroSubhead: string | null; introCopy: string | null; status: string; metaTitle: string | null; metaDescription: string | null; }
interface Vertical { id: number; slug: string; name: string; }
interface Topic { id: number; title: string; description: string | null; linkTarget: string | null; sortOrder: number; }

export default function PillarPagesAdminPanel() {
  const [pillars, setPillars] = useState<Pillar[]>([]);
  const [verticals, setVerticals] = useState<Vertical[]>([]);
  const [editing, setEditing] = useState<Pillar | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  async function load() {
    const [p, v] = await Promise.all([
      fetch("/api/pillar-pages").then((r) => r.json()),
      fetch("/api/verticals").then((r) => r.json()),
    ]);
    setPillars(p.data ?? []);
    setVerticals(v.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function select(p: Pillar) {
    setEditing(p);
    setMsg("");
    const res = await fetch(`/api/pillar-pages/${p.id}/topics`);
    const json = await res.json();
    setTopics(json.data ?? []);
  }

  async function save() {
    if (!editing) return;
    setSaving(true); setMsg("");
    const res = await fetch(`/api/pillar-pages/${editing.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editing),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) { setMsg(json.error ?? "Save failed"); return; }
    setMsg("Saved."); load();
  }

  async function saveTopic(t: Topic) {
    await fetch(`/api/pillar-pages/${editing!.id}/topics`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topics: [t] }),
    });
    setMsg("Topic saved.");
  }

  async function addTopic() {
    if (!editing) return;
    const res = await fetch(`/api/pillar-pages/${editing.id}/topics`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "New topic", description: "", linkTarget: "/", sortOrder: topics.length }),
    });
    const json = await res.json();
    setTopics((t) => [...t, json.data]);
  }

  async function removeTopic(topicId: number) {
    await fetch(`/api/pillar-pages/${editing!.id}/topics`, {
      method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topicId }),
    });
    setTopics((t) => t.filter((x) => x.id !== topicId));
  }

  const verticalName = (id: number) => verticals.find((v) => v.id === id)?.name ?? "—";

  return (
    <div>
      <h1 className="display text-2xl mb-1">Pillar Pages</h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>{pillars.length} vertical hub pages — one per vertical, mostly a preview of auto-fed content.</p>

      <div className="grid grid-cols-[240px_1fr] gap-6">
        <div className="space-y-1.5">
          {pillars.map((p) => (
            <button key={p.id} onClick={() => select(p)} className="w-full text-left p-3 rounded-lg border text-[13px]"
              style={{ background: editing?.id === p.id ? "var(--solar-light)" : "var(--paper-2)", borderColor: editing?.id === p.id ? "var(--solar-dark)" : "var(--line)" }}>
              <div className="font-semibold">{verticalName(p.verticalId)}</div>
              <div className="mono text-[10.5px] mt-1" style={{ color: "var(--text-soft)" }}>{p.status}</div>
            </button>
          ))}
        </div>

        {editing ? (
          <div className="space-y-6">
            <div className="p-6 rounded-xl border space-y-4" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Hero headline</label>
                <input value={editing.heroHeadline ?? ""} onChange={(e) => setEditing({ ...editing, heroHeadline: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Hero subhead</label>
                <input value={editing.heroSubhead ?? ""} onChange={(e) => setEditing({ ...editing, heroSubhead: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Intro copy</label>
                <textarea value={editing.introCopy ?? ""} onChange={(e) => setEditing({ ...editing, introCopy: e.target.value })} rows={3} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Status</label>
                  <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Meta title</label>
                  <input value={editing.metaTitle ?? ""} onChange={(e) => setEditing({ ...editing, metaTitle: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
                </div>
              </div>
              {msg && <p className="text-sm" style={{ color: msg.includes("failed") ? "#8a3319" : "var(--moss)" }}>{msg}</p>}
              <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-60" style={{ background: "var(--ink)", color: "#fff" }}>
                {saving ? "Saving…" : "Save hub page"}
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold">Topic tiles ({topics.length})</h3>
                <button onClick={addTopic} className="text-xs font-semibold" style={{ color: "var(--sky-dark)" }}>+ Add topic</button>
              </div>
              <div className="space-y-2">
                {topics.map((t, i) => (
                  <div key={t.id} className="p-4 rounded-lg border space-y-2" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
                    <div className="flex gap-2">
                      <input value={t.title} onChange={(e) => setTopics((prev) => prev.map((x, xi) => xi === i ? { ...x, title: e.target.value } : x))} className="flex-1 px-2.5 py-2 rounded border text-sm font-semibold" style={{ borderColor: "var(--line)" }} />
                      <button onClick={() => removeTopic(t.id)} className="text-xs px-2" style={{ color: "#8a3319" }}>✕</button>
                    </div>
                    <input value={t.description ?? ""} onChange={(e) => setTopics((prev) => prev.map((x, xi) => xi === i ? { ...x, description: e.target.value } : x))} placeholder="Description" className="w-full px-2.5 py-2 rounded border text-xs" style={{ borderColor: "var(--line)" }} />
                    <input value={t.linkTarget ?? ""} onChange={(e) => setTopics((prev) => prev.map((x, xi) => xi === i ? { ...x, linkTarget: e.target.value } : x))} placeholder="/link-target" className="w-full px-2.5 py-2 rounded border text-xs mono" style={{ borderColor: "var(--line)" }} />
                    <button onClick={() => saveTopic(t)} className="text-xs font-semibold underline" style={{ color: "var(--sky-dark)" }}>Save this topic</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-lg text-xs" style={{ background: "var(--sky-light)", color: "var(--sky-dark)" }}>
              The calculator grid, guide feed, and comparison feature card on this page are auto-populated from the Calculators, Guides, and Comparisons tables (filtered by vertical) — manage that content in those panels, not here.
            </div>
          </div>
        ) : (
          <div className="p-10 rounded-xl border text-center text-sm" style={{ background: "var(--paper-2)", borderColor: "var(--line)", color: "var(--text-soft)" }}>
            Select a pillar page to edit.
          </div>
        )}
      </div>
    </div>
  );
}
