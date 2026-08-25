"use client";

import { useEffect, useState } from "react";

interface AdSlot { id?: number; placementKey: string; adNetworkTag: string | null; enabled: boolean; }

const PLACEMENTS = [
  { key: "post_scroll", label: "Post-scroll (728×90 / 320×100)" },
  { key: "in_feed", label: "In-feed (728×90 / 320×100)" },
  { key: "sidebar_rail", label: "Sidebar rail (300×600)" },
  { key: "mobile_sticky", label: "Mobile sticky anchor (320×50)" },
];

export default function AdSlotsAdminPanel() {
  const [slots, setSlots] = useState<Record<string, AdSlot>>({});
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/ad-slots");
    const json = await res.json();
    const map: Record<string, AdSlot> = {};
    for (const p of PLACEMENTS) {
      const existing = (json.data ?? []).find((s: AdSlot) => s.placementKey === p.key);
      map[p.key] = existing ?? { placementKey: p.key, adNetworkTag: "", enabled: true };
    }
    setSlots(map);
  }
  useEffect(() => { load(); }, []);

  async function save(key: string) {
    setMsg("");
    const res = await fetch("/api/ad-slots", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(slots[key]),
    });
    if (res.ok) setMsg(`Saved ${key}.`);
    else setMsg("Save failed.");
  }

  return (
    <div>
      <h1 className="display text-2xl mb-1">Ad Slots</h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>4 fixed placements across the site.</p>
      {msg && <p className="text-sm mb-4" style={{ color: msg.includes("failed") ? "#8a3319" : "var(--moss)" }}>{msg}</p>}

      <div className="space-y-4">
        {PLACEMENTS.map((p) => {
          const slot = slots[p.key];
          if (!slot) return null;
          return (
            <div key={p.key} className="p-5 rounded-xl border" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold">{p.label}</h3>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={slot.enabled} onChange={(e) => setSlots((s) => ({ ...s, [p.key]: { ...slot, enabled: e.target.checked } }))} />
                  Enabled
                </label>
              </div>
              <textarea
                placeholder="Ad network embed tag (HTML)…"
                value={slot.adNetworkTag ?? ""}
                onChange={(e) => setSlots((s) => ({ ...s, [p.key]: { ...slot, adNetworkTag: e.target.value } }))}
                rows={2} className="w-full px-3 py-2.5 rounded-lg border text-xs font-mono mb-3" style={{ borderColor: "var(--line)" }}
              />
              <button onClick={() => save(p.key)} className="px-4 py-2 rounded-lg text-xs font-semibold" style={{ background: "var(--ink)", color: "#fff" }}>Save</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
