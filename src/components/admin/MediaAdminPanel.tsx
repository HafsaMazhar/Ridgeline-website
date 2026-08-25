"use client";

import { useEffect, useState } from "react";

interface MediaItem { id: number; fileUrl: string; webpUrl: string | null; altText: string; createdAt: string; }
interface Usage { teamAvatars: { id: number; name: string }[]; guideOgImages: { id: number; title: string }[]; pageOgImages: { id: number; slug: string }[]; }

export default function MediaAdminPanel() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [fileUrl, setFileUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [adding, setAdding] = useState(false);
  const [msg, setMsg] = useState("");
  const [usageFor, setUsageFor] = useState<number | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);

  async function load() {
    const res = await fetch("/api/media");
    const json = await res.json();
    setItems(json.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function addMedia() {
    if (!fileUrl || !altText) { setMsg("Both a URL and alt text are required."); return; }
    setAdding(true); setMsg("");
    const res = await fetch("/api/media", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileUrl, altText }),
    });
    const json = await res.json();
    setAdding(false);
    if (!res.ok) { setMsg(json.error ?? "Failed to add"); return; }
    setFileUrl(""); setAltText(""); setMsg("Added.");
    load();
  }

  async function checkUsage(id: number) {
    setUsageFor(id);
    const res = await fetch(`/api/media/${id}`);
    const json = await res.json();
    setUsage(json.data ?? null);
  }

  async function deleteItem(id: number) {
    const usageRes = await fetch(`/api/media/${id}`);
    const usageJson = await usageRes.json();
    const inUse = usageJson.data && (usageJson.data.teamAvatars.length || usageJson.data.guideOgImages.length || usageJson.data.pageOgImages.length);
    if (inUse && !confirm("This image is currently in use elsewhere on the site. Delete anyway?")) return;
    await fetch(`/api/media/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <h1 className="display text-2xl mb-1">Media Library</h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>{items.length} assets.</p>
      <p className="text-[12.5px] mb-6 p-3 rounded-lg" style={{ background: "var(--sky-light)", color: "var(--sky-dark)" }}>
        No object storage is configured in this build — paste a URL to an already-hosted image (e.g. from your own CDN, or a temporary host) rather than uploading a file directly. Every entry requires alt text, per the spec&apos;s accessibility requirement.
      </p>

      <div className="p-5 rounded-xl border mb-6 flex gap-3 items-end flex-wrap" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
        <div className="flex-1 min-w-[240px]">
          <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Image URL</label>
          <input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="https://…" className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
        </div>
        <div className="flex-1 min-w-[240px]">
          <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: "var(--text-soft)" }}>Alt text (required)</label>
          <input value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="Describe the image" className="w-full px-3 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
        </div>
        <button onClick={addMedia} disabled={adding} className="px-5 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-60" style={{ background: "var(--ink)", color: "#fff" }}>
          {adding ? "Adding…" : "Add to library"}
        </button>
      </div>
      {msg && <p className="text-sm mb-4" style={{ color: msg.includes("required") || msg.includes("Failed") ? "#8a3319" : "var(--moss)" }}>{msg}</p>}

      <div className="grid grid-cols-4 gap-4">
        {items.map((m) => (
          <div key={m.id} className="rounded-xl border overflow-hidden" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.fileUrl} alt={m.altText} className="w-full h-28 object-cover" onError={(e) => { (e.target as HTMLImageElement).style.opacity = "0.2"; }} />
            <div className="p-3">
              <div className="text-xs truncate" title={m.altText}>{m.altText}</div>
              <div className="flex justify-between mt-2">
                <button onClick={() => checkUsage(m.id)} className="text-[11px] underline" style={{ color: "var(--sky-dark)" }}>Where used?</button>
                <button onClick={() => deleteItem(m.id)} className="text-[11px]" style={{ color: "#8a3319" }}>Delete</button>
              </div>
              {usageFor === m.id && usage && (
                <div className="mt-2 p-2 rounded text-[10.5px]" style={{ background: "var(--paper)" }}>
                  {usage.teamAvatars.length === 0 && usage.guideOgImages.length === 0 && usage.pageOgImages.length === 0 ? (
                    <span style={{ color: "var(--text-soft)" }}>Not currently used anywhere.</span>
                  ) : (
                    <>
                      {usage.teamAvatars.map((t) => <div key={t.id}>Avatar: {t.name}</div>)}
                      {usage.guideOgImages.map((g) => <div key={g.id}>Guide OG image: {g.title}</div>)}
                      {usage.pageOgImages.map((p) => <div key={p.id}>Page OG image: {p.slug}</div>)}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm col-span-4" style={{ color: "var(--text-soft)" }}>No media yet — add your first image above.</p>}
      </div>
    </div>
  );
}
