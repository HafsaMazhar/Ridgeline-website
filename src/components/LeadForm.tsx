"use client";

import { useState } from "react";

const REASONS = [
  "Correction to a cost figure or guide",
  "Question about a calculator",
  "Affiliate partner or advertising feedback",
  "Press or partnership inquiry",
  "Privacy request (CCPA / GDPR)",
  "Something else",
];

export default function LeadForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, sourcePage: "/contact" }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error ?? "Something went wrong");
        setStatus("error");
        return;
      }
      setStatus("sent");
    } catch {
      setErrorMsg("Couldn't reach the server.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="p-8 rounded-2xl border text-center" style={{ background: "var(--moss-light)", borderColor: "var(--moss)" }}>
        <h3 className="text-lg mb-1" style={{ color: "var(--moss)" }}>Message sent</h3>
        <p className="text-sm" style={{ color: "var(--moss)" }}>Thanks — our editorial team will get back to you soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-8 rounded-2xl border space-y-5" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
      {/* honeypot — hidden from real users, bots tend to fill every field */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" />

      <div>
        <label className="block text-[12.5px] font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--text-soft)" }}>Name</label>
        <input name="name" required className="w-full px-3.5 py-3 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
      </div>
      <div>
        <label className="block text-[12.5px] font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--text-soft)" }}>Email</label>
        <input type="email" name="email" required className="w-full px-3.5 py-3 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
      </div>
      <div>
        <label className="block text-[12.5px] font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--text-soft)" }}>Reason for contact</label>
        <select name="reason" required className="w-full px-3.5 py-3 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }}>
          {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-[12.5px] font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--text-soft)" }}>Message</label>
        <textarea name="message" required rows={5} className="w-full px-3.5 py-3 rounded-lg border text-sm" style={{ borderColor: "var(--line)" }} />
      </div>

      {status === "error" && <p className="text-sm" style={{ color: "#8a3319" }}>{errorMsg}</p>}

      <button type="submit" disabled={status === "sending"} className="w-full py-3.5 rounded-lg font-semibold text-[15px] disabled:opacity-60" style={{ background: "var(--ink)", color: "#fff" }}>
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
