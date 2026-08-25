"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function AdminSidebar({
  panels, userName, roleLabel,
}: {
  panels: { key: string; label: string; href: string }[];
  userName: string; roleLabel: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="w-64 flex-shrink-0 flex flex-col" style={{ background: "var(--storm)", color: "var(--text-inverse)" }}>
      <div className="p-6">
        <div className="display text-lg mb-1">Ridgeline</div>
        <div className="text-[11px]" style={{ color: "var(--text-inverse-soft)" }}>Admin console</div>
      </div>
      <nav className="flex-1 px-3 space-y-0.5">
        {panels.map((p) => {
          const active = pathname === p.href;
          return (
            <Link
              key={p.key}
              href={p.href}
              className="block px-3.5 py-2.5 rounded-lg text-[13.5px]"
              style={{ background: active ? "rgba(255,255,255,0.08)" : "transparent", color: active ? "var(--text-inverse)" : "var(--text-inverse-soft)", fontWeight: active ? 600 : 400 }}
            >
              {p.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t" style={{ borderColor: "var(--line-dark)" }}>
        <div className="text-[13px] font-semibold">{userName}</div>
        <div className="text-[11px] mb-3" style={{ color: "var(--text-inverse-soft)" }}>{roleLabel}</div>
        <button onClick={logout} className="text-[12px] underline" style={{ color: "var(--text-inverse-soft)" }}>Sign out</button>
      </div>
    </aside>
  );
}
