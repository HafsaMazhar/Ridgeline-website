"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("dana@ridgeline.co");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) { setError(json.error ?? "Login failed"); return; }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--storm)" }}>
      <form onSubmit={handleSubmit} className="w-full max-w-sm p-8 rounded-2xl" style={{ background: "var(--paper-2)" }}>
        <h1 className="display text-2xl mb-1">Ridgeline Admin</h1>
        <p className="text-sm mb-6" style={{ color: "var(--text-soft)" }}>Sign in to the CMS.</p>
        <div className="mb-4">
          <label className="block text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--text-soft)" }}>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="w-full px-3.5 py-3 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
        </div>
        <div className="mb-5">
          <label className="block text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--text-soft)" }}>Password</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required className="w-full px-3.5 py-3 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
        </div>
        {error && <p className="text-sm mb-4" style={{ color: "#8a3319" }}>{error}</p>}
        <button disabled={loading} className="w-full py-3 rounded-lg font-semibold text-sm disabled:opacity-60" style={{ background: "var(--ink)", color: "#fff" }}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-[11px] mt-5" style={{ color: "var(--text-soft)" }}>
          Dev seed accounts (password: <code>ridgeline-dev-2026</code>): dana@ (admin), priya@ (editor), marcus@ (writer), sofia@ (seo), tom@ (reviewer) — all @ridgeline.co
        </p>
      </form>
    </div>
  );
}
