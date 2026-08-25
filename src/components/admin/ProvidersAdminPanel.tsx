"use client";

import { useEffect, useState } from "react";

interface Provider { id: number; name: string; description: string | null; affiliateUrl: string | null; specialtyTags: string[]; rating: number | null; reviewCount: number | null; responseTimeNote: string | null; }

export default function ProvidersAdminPanel() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [editing, setEditing] = useState<Provider | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/providers");
    const json = await res.json();
    setProviders(json.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true); setMsg("");
    const res = await fetch(`/api/providers/${editing.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editing),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) { setMsg(json.error ?? "Save failed"); return; }
    setMsg("Saved."); load();
  }

  async function addProvider() {
    const res = await fetch("/api/providers", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "New provider", specialtyTags: [], rating: 4.5, reviewCount: 0 }),
    });
    const json = await res.json();
    await load();
    setEditing(json.data);
  }

  async function removeProvider(id: number) {
    if (!confirm("Delete this provider? This will also remove it from any city ranking lists.")) return;
    await fetch(`/api/providers/${id}`, { method: "DELETE" });
    if (editing?.id === id) setEditing(null);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <h1 className="display text-2xl">Provider Directory</h1>
        <button onClick={addProvider} className="px-4 py-2 rounded-lg text-sm font-semibold" style={{ background: "var(--ink)", color: "#fff" }}>+ Add provider</button>
      </div>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>{providers.length} providers — used across city pages and provider-ranking comparison pages.</p>

      <div className="grid grid-cols-[280px_1fr] gap-6">
        <div className="space-y-1.5">
          {providers.map((p) => (
            <button key={p.id} onClick={() => { setEditing(p); setMsg(""); }} className="w-full text-left p-3 rounded-lg border text-[13px]"
              style={{ background: editing?.id === p.id ? "var(--solar-light)" : "var(--paper-2)", borderColor: editing?.id === p.id ? "var(--solar-dark)" : "var(--line)" }}>
              <div className="font-semibold">{p.name}</div>
              <div className="mono text-[10.5px] mt-1" style={{ color: "var(--text-soft)" }}>★ {p.rating ?? "—"} · {p.reviewCount ?? 0} reviews</div>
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
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Description</label>
              <textarea value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={2} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Affiliate URL</label>
              <input value={editing.affiliateUrl ?? ""} onChange={(e) => setEditing({ ...editing, affiliateUrl: e.target.value })} placeholder="https://…" className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Specialty tags (comma-separated)</label>
              <input
                value={editing.specialtyTags.join(", ")}
                onChange={(e) => setEditing({ ...editing, specialtyTags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
                placeholder="roofing, storm-damage"
                className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Rating</label>
                <input type="number" step="0.1" min="0" max="5" value={editing.rating ?? ""} onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Review count</label>
                <input type="number" value={editing.reviewCount ?? 0} onChange={(e) => setEditing({ ...editing, reviewCount: Number(e.target.value) })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Response time note</label>
                <input value={editing.responseTimeNote ?? ""} onChange={(e) => setEditing({ ...editing, responseTimeNote: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
              </div>
            </div>
            {msg && <p className="text-sm" style={{ color: msg.includes("failed") ? "#8a3319" : "var(--moss)" }}>{msg}</p>}
            <div className="flex gap-3">
              <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-60" style={{ background: "var(--ink)", color: "#fff" }}>
                {saving ? "Saving…" : "Save provider"}
              </button>
              <button onClick={() => removeProvider(editing.id)} className="px-5 py-2.5 rounded-lg font-semibold text-sm" style={{ background: "var(--rust-light, #F4DED4)", color: "#8a3319" }}>
                Delete
              </button>
            </div>
          </div>
        ) : (
          <div className="p-10 rounded-xl border text-center text-sm" style={{ background: "var(--paper-2)", borderColor: "var(--line)", color: "var(--text-soft)" }}>
            Select a provider to edit, or add a new one.
          </div>
        )}
      </div>
    </div>
  );
}
