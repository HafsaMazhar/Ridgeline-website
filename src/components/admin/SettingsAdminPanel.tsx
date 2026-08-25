"use client";

import { useEffect, useState } from "react";

const KEYS = [
  { key: "site_name", label: "Site name" },
  { key: "default_meta_title", label: "Default meta title" },
  { key: "default_meta_description", label: "Default meta description" },
  { key: "support_email", label: "Support email" },
];

export default function SettingsAdminPanel() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/site-settings");
    const json = await res.json();
    setSettings(json.data ?? {});
  }
  useEffect(() => { load(); }, []);

  async function save() {
    setSaving(true); setMsg("");
    const res = await fetch("/api/site-settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
    setSaving(false);
    setMsg(res.ok ? "Saved." : "Save failed (admin only).");
  }

  return (
    <div>
      <h1 className="display text-2xl mb-1">Site Settings</h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>Global defaults. Admin only.</p>

      <div className="p-6 rounded-xl border space-y-4 max-w-lg" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
        {KEYS.map((k) => (
          <div key={k.key}>
            <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>{k.label}</label>
            <input
              value={settings[k.key] ?? ""}
              onChange={(e) => setSettings((s) => ({ ...s, [k.key]: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }}
            />
          </div>
        ))}
        {msg && <p className="text-sm" style={{ color: msg.includes("failed") ? "#8a3319" : "var(--moss)" }}>{msg}</p>}
        <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-60" style={{ background: "var(--ink)", color: "#fff" }}>
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </div>
  );
}
