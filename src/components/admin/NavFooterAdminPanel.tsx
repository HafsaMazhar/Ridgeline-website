"use client";

import { useEffect, useState } from "react";

interface NavItem { id?: number; label: string; linkTarget: string; groupLabel?: string | null; sortOrder: number; }

export default function NavFooterAdminPanel() {
  const [navItems, setNavItems] = useState<NavItem[]>([]);
  const [footerItems, setFooterItems] = useState<NavItem[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    const [n, f] = await Promise.all([
      fetch("/api/nav-items").then((r) => r.json()),
      fetch("/api/footer-items").then((r) => r.json()),
    ]);
    setNavItems(n.data ?? []);
    setFooterItems(f.data ?? []);
  }
  useEffect(() => { load(); }, []);

  function updateNav(i: number, patch: Partial<NavItem>) {
    setNavItems((items) => items.map((it, idx) => idx === i ? { ...it, ...patch } : it));
  }
  function updateFooter(i: number, patch: Partial<NavItem>) {
    setFooterItems((items) => items.map((it, idx) => idx === i ? { ...it, ...patch } : it));
  }

  async function saveNav() {
    const res = await fetch("/api/nav-items", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: navItems }) });
    setMsg(res.ok ? "Nav saved." : "Nav save failed.");
    load();
  }
  async function saveFooter() {
    const res = await fetch("/api/footer-items", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: footerItems }) });
    setMsg(res.ok ? "Footer saved." : "Footer save failed.");
    load();
  }

  return (
    <div>
      <h1 className="display text-2xl mb-1">Nav &amp; Footer</h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>Site-wide navigation and footer links.</p>
      {msg && <p className="text-sm mb-4" style={{ color: msg.includes("failed") ? "#8a3319" : "var(--moss)" }}>{msg}</p>}

      <div className="grid grid-cols-2 gap-6">
        <div className="p-5 rounded-xl border" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
          <h3 className="text-sm font-semibold mb-3">Header nav ({navItems.length})</h3>
          <div className="space-y-2 mb-3">
            {navItems.map((it, i) => (
              <div key={i} className="flex gap-2">
                <input value={it.label} onChange={(e) => updateNav(i, { label: e.target.value })} placeholder="Label" className="flex-1 px-2.5 py-2 rounded border text-xs" style={{ borderColor: "var(--line)" }} />
                <input value={it.linkTarget} onChange={(e) => updateNav(i, { linkTarget: e.target.value })} placeholder="/path" className="flex-1 px-2.5 py-2 rounded border text-xs" style={{ borderColor: "var(--line)" }} />
                <button onClick={() => setNavItems((items) => items.filter((_, idx) => idx !== i))} className="text-xs px-2" style={{ color: "#8a3319" }}>✕</button>
              </div>
            ))}
          </div>
          <button onClick={() => setNavItems((items) => [...items, { label: "New link", linkTarget: "/", sortOrder: items.length }])} className="text-xs font-semibold mr-3" style={{ color: "var(--sky-dark)" }}>+ Add link</button>
          <button onClick={saveNav} className="px-4 py-2 rounded-lg text-xs font-semibold" style={{ background: "var(--ink)", color: "#fff" }}>Save nav</button>
        </div>

        <div className="p-5 rounded-xl border" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
          <h3 className="text-sm font-semibold mb-3">Footer links ({footerItems.length})</h3>
          <div className="space-y-2 mb-3">
            {footerItems.map((it, i) => (
              <div key={i} className="flex gap-2">
                <input value={it.groupLabel ?? ""} onChange={(e) => updateFooter(i, { groupLabel: e.target.value })} placeholder="Group" className="w-20 px-2.5 py-2 rounded border text-xs" style={{ borderColor: "var(--line)" }} />
                <input value={it.label} onChange={(e) => updateFooter(i, { label: e.target.value })} placeholder="Label" className="flex-1 px-2.5 py-2 rounded border text-xs" style={{ borderColor: "var(--line)" }} />
                <input value={it.linkTarget} onChange={(e) => updateFooter(i, { linkTarget: e.target.value })} placeholder="/path" className="flex-1 px-2.5 py-2 rounded border text-xs" style={{ borderColor: "var(--line)" }} />
                <button onClick={() => setFooterItems((items) => items.filter((_, idx) => idx !== i))} className="text-xs px-2" style={{ color: "#8a3319" }}>✕</button>
              </div>
            ))}
          </div>
          <button onClick={() => setFooterItems((items) => [...items, { label: "New link", linkTarget: "/", groupLabel: "Company", sortOrder: items.length }])} className="text-xs font-semibold mr-3" style={{ color: "var(--sky-dark)" }}>+ Add link</button>
          <button onClick={saveFooter} className="px-4 py-2 rounded-lg text-xs font-semibold" style={{ background: "var(--ink)", color: "#fff" }}>Save footer</button>
        </div>
      </div>
    </div>
  );
}
