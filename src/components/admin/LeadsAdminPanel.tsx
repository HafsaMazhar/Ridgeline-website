"use client";

import { useEffect, useState } from "react";

interface Lead { id: number; name: string; email: string; reason: string; message: string; sourcePage: string | null; handled: boolean; createdAt: string; }

export default function LeadsAdminPanel() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState<"all" | "unhandled">("unhandled");

  async function load() {
    const res = await fetch("/api/leads");
    const json = await res.json();
    setLeads(json.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function toggleHandled(id: number, handled: boolean) {
    await fetch(`/api/leads/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ handled }),
    });
    load();
  }

  const visible = filter === "unhandled" ? leads.filter((l) => !l.handled) : leads;

  function exportCsv() {
    const rows = [
      ["Name", "Email", "Reason", "Message", "Source page", "Handled", "Submitted"],
      ...visible.map((l) => [l.name, l.email, l.reason, l.message.replace(/\n/g, " "), l.sourcePage ?? "", l.handled ? "yes" : "no", l.createdAt]),
    ];
    const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ridgeline-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <h1 className="display text-2xl">Leads</h1>
        <div className="flex gap-2">
          <button onClick={() => setFilter("unhandled")} className="px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: filter === "unhandled" ? "var(--ink)" : "var(--paper-2)", color: filter === "unhandled" ? "#fff" : "var(--ink)", border: "1px solid var(--line)" }}>Unhandled</button>
          <button onClick={() => setFilter("all")} className="px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: filter === "all" ? "var(--ink)" : "var(--paper-2)", color: filter === "all" ? "#fff" : "var(--ink)", border: "1px solid var(--line)" }}>All</button>
          <button onClick={exportCsv} className="px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: "var(--sky-dark)", color: "#fff" }}>Export CSV</button>
        </div>
      </div>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>{visible.length} of {leads.length} shown.</p>

      <div className="space-y-3">
        {visible.map((l) => (
          <div key={l.id} className="p-5 rounded-xl border" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-semibold text-sm">{l.name} <span className="font-normal" style={{ color: "var(--text-soft)" }}>&lt;{l.email}&gt;</span></div>
                <div className="mono text-[11px] mt-1" style={{ color: "var(--text-soft)" }}>{l.reason} · {new Date(l.createdAt).toLocaleString()} {l.sourcePage && `· from ${l.sourcePage}`}</div>
              </div>
              <button onClick={() => toggleHandled(l.id, !l.handled)} className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap" style={{ background: l.handled ? "var(--moss-light)" : "var(--solar-light)", color: l.handled ? "var(--moss)" : "var(--solar-dark)" }}>
                {l.handled ? "✓ Handled" : "Mark handled"}
              </button>
            </div>
            <p className="text-sm mt-3" style={{ color: "var(--ink)" }}>{l.message}</p>
          </div>
        ))}
        {visible.length === 0 && <p className="text-sm" style={{ color: "var(--text-soft)" }}>Nothing here.</p>}
      </div>
    </div>
  );
}
