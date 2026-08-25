"use client";

import { useEffect, useState } from "react";

interface Member { id: number; name: string; roleTitle: string | null; bio: string | null; group: string; metaChip1: string | null; metaChip2: string | null; sortOrder: number; }

export default function TeamAdminPanel() {
  const [members, setMembers] = useState<Member[]>([]);
  const [editing, setEditing] = useState<Member | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/team-members");
    const json = await res.json();
    setMembers(json.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true); setMsg("");
    const res = await fetch(`/api/team-members/${editing.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editing),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) { setMsg(json.error ?? "Save failed"); return; }
    setMsg("Saved."); load();
  }

  async function addMember() {
    const res = await fetch("/api/team-members", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "New team member", group: "editorial", sortOrder: members.length }),
    });
    const json = await res.json();
    await load();
    setEditing(json.data);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <h1 className="display text-2xl">Team</h1>
        <button onClick={addMember} className="px-4 py-2 rounded-lg text-sm font-semibold" style={{ background: "var(--ink)", color: "#fff" }}>+ Add member</button>
      </div>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>{members.length} team members.</p>

      <div className="grid grid-cols-[280px_1fr] gap-6">
        <div className="space-y-1.5">
          {members.map((m) => (
            <button key={m.id} onClick={() => { setEditing(m); setMsg(""); }} className="w-full text-left p-3 rounded-lg border text-[13px]"
              style={{ background: editing?.id === m.id ? "var(--solar-light)" : "var(--paper-2)", borderColor: editing?.id === m.id ? "var(--solar-dark)" : "var(--line)" }}>
              <div className="font-semibold">{m.name}</div>
              <div className="mono text-[10.5px] mt-1" style={{ color: "var(--text-soft)" }}>{m.group}</div>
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
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Role title</label>
              <input value={editing.roleTitle ?? ""} onChange={(e) => setEditing({ ...editing, roleTitle: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Bio</label>
              <textarea value={editing.bio ?? ""} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} rows={3} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Group</label>
              <select value={editing.group} onChange={(e) => setEditing({ ...editing, group: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }}>
                <option value="editorial">Editorial</option>
                <option value="reviewer">Reviewer</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Meta chip 1</label>
                <input value={editing.metaChip1 ?? ""} onChange={(e) => setEditing({ ...editing, metaChip1: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Meta chip 2</label>
                <input value={editing.metaChip2 ?? ""} onChange={(e) => setEditing({ ...editing, metaChip2: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
              </div>
            </div>
            {msg && <p className="text-sm" style={{ color: msg.includes("failed") ? "#8a3319" : "var(--moss)" }}>{msg}</p>}
            <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-60" style={{ background: "var(--ink)", color: "#fff" }}>
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        ) : (
          <div className="p-10 rounded-xl border text-center text-sm" style={{ background: "var(--paper-2)", borderColor: "var(--line)", color: "var(--text-soft)" }}>
            Select a team member to edit.
          </div>
        )}
      </div>
    </div>
  );
}
