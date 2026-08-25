"use client";

import { useEffect, useState } from "react";

interface City { id: number; name: string; state: string; slug: string; status: string; localEditorialCopy: string | null; atAGlanceStats: { label: string; value: string }[]; }
interface Provider { id: number; name: string; description: string | null; rating: number | null; reviewCount: number | null; }
interface Ranking { id: number; rankPosition: number; badgeLabel: string | null; provider: Provider; }

export default function CitiesAdminPanel() {
  const [cities, setCities] = useState<City[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [editing, setEditing] = useState<City | null>(null);
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [addProviderId, setAddProviderId] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  async function load() {
    const [c, p] = await Promise.all([
      fetch("/api/cities").then((r) => r.json()),
      fetch("/api/providers").then((r) => r.json()),
    ]);
    setCities(c.data ?? []);
    setProviders(p.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function select(city: City) {
    setEditing(city);
    setMsg("");
    const res = await fetch(`/api/cities/${city.id}/rankings`);
    const json = await res.json();
    setRankings(json.data ?? []);
  }

  async function save() {
    if (!editing) return;
    setSaving(true); setMsg("");
    const res = await fetch(`/api/cities/${editing.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editing),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) { setMsg(json.error ?? "Save failed"); return; }
    setMsg("Saved."); load();
  }

  async function addRanking() {
    if (!editing || !addProviderId) return;
    await fetch(`/api/cities/${editing.id}/rankings`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ providerId: Number(addProviderId), rankPosition: rankings.length + 1 }),
    });
    setAddProviderId("");
    select(editing);
  }

  async function removeRanking(rankingId: number) {
    await fetch(`/api/cities/${editing!.id}/rankings`, {
      method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rankingId }),
    });
    select(editing!);
  }

  return (
    <div>
      <h1 className="display text-2xl mb-1">Cities &amp; Providers</h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>{cities.length} cities, {providers.length} providers.</p>

      <div className="grid grid-cols-[280px_1fr] gap-6">
        <div className="space-y-1.5">
          {cities.map((c) => (
            <button key={c.id} onClick={() => select(c)} className="w-full text-left p-3 rounded-lg border text-[13px]"
              style={{ background: editing?.id === c.id ? "var(--solar-light)" : "var(--paper-2)", borderColor: editing?.id === c.id ? "var(--solar-dark)" : "var(--line)" }}>
              <div className="font-semibold">{c.name}, {c.state}</div>
              <div className="mono text-[10.5px] mt-1" style={{ color: "var(--text-soft)" }}>{c.status}</div>
            </button>
          ))}
        </div>

        {editing ? (
          <div className="space-y-6">
            <div className="p-6 rounded-xl border space-y-4" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Local editorial copy</label>
                <textarea value={editing.localEditorialCopy ?? ""} onChange={(e) => setEditing({ ...editing, localEditorialCopy: e.target.value })} rows={3} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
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
                {saving ? "Saving…" : "Save city"}
              </button>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3">Provider rankings ({rankings.length})</h3>
              <div className="space-y-2 mb-3">
                {rankings.map((r) => (
                  <div key={r.id} className="p-3 rounded-lg border flex items-center justify-between" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
                    <div>
                      <span className="display font-semibold mr-2">#{r.rankPosition}</span>
                      <span className="text-sm">{r.provider.name}</span>
                    </div>
                    <button onClick={() => removeRanking(r.id)} className="text-xs" style={{ color: "#8a3319" }}>Remove</button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <select value={addProviderId} onChange={(e) => setAddProviderId(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }}>
                  <option value="">Add a provider…</option>
                  {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <button onClick={addRanking} className="px-4 py-2 rounded-lg text-sm font-semibold" style={{ background: "var(--sky-dark)", color: "#fff" }}>Add</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-10 rounded-xl border text-center text-sm" style={{ background: "var(--paper-2)", borderColor: "var(--line)", color: "var(--text-soft)" }}>
            Select a city to edit.
          </div>
        )}
      </div>
    </div>
  );
}
