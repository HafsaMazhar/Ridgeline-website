"use client";

import { useEffect, useState } from "react";

interface Guide {
  id: number; slug: string; title: string; dek: string | null; body: string | null;
  status: string; minRead: number | null; metaTitle: string | null; metaDescription: string | null;
}
interface Version { id: number; snapshot: { title?: string; updatedAt?: string }; createdAt: string; }

export default function GuidesAdminPanel() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [editing, setEditing] = useState<Guide | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [versions, setVersions] = useState<Version[]>([]);
  const [showVersions, setShowVersions] = useState(false);

  async function load() {
    const res = await fetch("/api/guides");
    const json = await res.json();
    setGuides(json.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function loadVersions(guideId: number) {
    const res = await fetch(`/api/guides/${guideId}/versions`);
    const json = await res.json();
    setVersions(json.data ?? []);
  }

  async function rollback(versionId: number) {
    if (!editing) return;
    if (!confirm("Roll back to this version? The current state will be saved as a new version first, so this is reversible.")) return;
    const res = await fetch(`/api/guides/${editing.id}/rollback/${versionId}`, { method: "POST" });
    const json = await res.json();
    if (res.ok) {
      setEditing(json.data);
      setMsg("Rolled back.");
      loadVersions(editing.id);
      load();
    } else {
      setMsg(json.error ?? "Rollback failed");
    }
  }

  async function save() {
    if (!editing) return;
    setSaving(true);
    setMsg("");
    const res = await fetch(`/api/guides/${editing.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) { setMsg(json.error ?? "Save failed"); return; }
    setMsg("Saved.");
    load();
  }

  return (
    <div>
      <h1 className="display text-2xl mb-1">Guides</h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>{guides.length} guides.</p>

      <div className="grid grid-cols-[280px_1fr] gap-6">
        <div className="space-y-1.5">
          {guides.map((g) => (
            <button
              key={g.id}
              onClick={() => { setEditing(g); setMsg(""); setShowVersions(false); loadVersions(g.id); }}
              className="w-full text-left p-3 rounded-lg border text-[13px]"
              style={{ background: editing?.id === g.id ? "var(--solar-light)" : "var(--paper-2)", borderColor: editing?.id === g.id ? "var(--solar-dark)" : "var(--line)" }}
            >
              <div className="font-semibold">{g.title}</div>
              <div className="mono text-[10.5px] mt-1" style={{ color: "var(--text-soft)" }}>{g.status}</div>
            </button>
          ))}
        </div>

        {editing ? (
          <div className="p-6 rounded-xl border space-y-4" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Title</label>
              <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Dek</label>
              <input value={editing.dek ?? ""} onChange={(e) => setEditing({ ...editing, dek: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Body (HTML)</label>
              <textarea value={editing.body ?? ""} onChange={(e) => setEditing({ ...editing, body: e.target.value })} rows={10} className="w-full px-3 py-2.5 rounded-lg border text-sm font-mono" style={{ borderColor: "var(--line)" }} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Status</label>
                <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Min read</label>
                <input type="number" value={editing.minRead ?? 5} onChange={(e) => setEditing({ ...editing, minRead: Number(e.target.value) })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
              </div>
            </div>
            {msg && <p className="text-sm" style={{ color: msg === "Saved." ? "var(--moss)" : "#8a3319" }}>{msg}</p>}
            <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-60" style={{ background: "var(--ink)", color: "#fff" }}>
              {saving ? "Saving…" : "Save changes"}
            </button>
            <button onClick={() => setShowVersions((v) => !v)} className="ml-3 text-sm underline" style={{ color: "var(--sky-dark)" }}>
              {showVersions ? "Hide version history" : `Version history (${versions.length})`}
            </button>

            {showVersions && (
              <div className="mt-4 pt-4 border-t space-y-2" style={{ borderColor: "var(--line)" }}>
                {versions.length === 0 && <p className="text-xs" style={{ color: "var(--text-soft)" }}>No saved versions yet — versions are created automatically each time you save an edit.</p>}
                {versions.map((v) => (
                  <div key={v.id} className="flex items-center justify-between p-3 rounded-lg" style={{ background: "var(--paper)" }}>
                    <div className="text-xs">
                      <div className="font-semibold">{v.snapshot.title ?? "Untitled snapshot"}</div>
                      <div style={{ color: "var(--text-soft)" }}>{new Date(v.createdAt).toLocaleString()}</div>
                    </div>
                    <button onClick={() => rollback(v.id)} className="text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ background: "var(--solar-light)", color: "var(--solar-dark)" }}>
                      Roll back to this
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="p-10 rounded-xl border text-center text-sm" style={{ background: "var(--paper-2)", borderColor: "var(--line)", color: "var(--text-soft)" }}>
            Select a guide to edit.
          </div>
        )}
      </div>
    </div>
  );
}
