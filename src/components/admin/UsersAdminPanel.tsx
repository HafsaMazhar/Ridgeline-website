"use client";

import { useEffect, useState } from "react";

interface AdminUser { id: number; name: string; email: string; role: string; }

const ROLES = ["admin", "editor", "writer", "seo", "reviewer"];

export default function UsersAdminPanel() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/admin-users");
    const json = await res.json();
    if (res.ok) setUsers(json.data ?? []);
    else setMsg(json.error ?? "Failed to load users (admin only)");
  }
  useEffect(() => { load(); }, []);

  async function updateRole(id: number, role: string) {
    const res = await fetch(`/api/admin-users/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role }),
    });
    if (res.ok) { setMsg("Role updated."); load(); }
    else setMsg("Update failed.");
  }

  return (
    <div>
      <h1 className="display text-2xl mb-1">Users &amp; Roles</h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>{users.length} admin users. Admin only.</p>
      {msg && <p className="text-sm mb-4" style={{ color: msg.includes("failed") || msg.includes("Failed") ? "#8a3319" : "var(--moss)" }}>{msg}</p>}

      <div className="space-y-2">
        {users.map((u) => (
          <div key={u.id} className="p-4 rounded-xl border flex items-center justify-between" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
            <div>
              <div className="text-sm font-semibold">{u.name}</div>
              <div className="text-xs" style={{ color: "var(--text-soft)" }}>{u.email}</div>
            </div>
            <select value={u.role} onChange={(e) => updateRole(u.id, e.target.value)} className="px-3 py-2 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
