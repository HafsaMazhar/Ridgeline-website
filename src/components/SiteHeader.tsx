import Link from "next/link";
import { getNavItems } from "@/lib/site-data";

export default async function SiteHeader({ activeVertical }: { activeVertical?: string }) {
  const nav = await getNavItems();

  return (
    <header className="sticky top-0 z-50 border-b" style={{ background: "rgba(28,39,51,0.97)", backdropFilter: "blur(6px)", borderColor: "var(--line-dark)" }}>
      <div className="wrap flex items-center justify-between gap-6 py-4">
        <Link href="/" className="flex items-center gap-2.5" style={{ color: "var(--text-inverse)" }}>
          <LogoMark />
          <span className="display text-xl">Ridgeline</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {nav.length === 0 && (
            <>
              <Link href="/pillar/roofing" className="text-sm font-medium" style={{ color: "var(--text-inverse-soft)" }}>Roofing</Link>
              <Link href="/pillar/spray-foam-removal" className="text-sm font-medium" style={{ color: "var(--text-inverse-soft)" }}>Spray Foam Removal</Link>
              <Link href="/pillar/solar" className="text-sm font-medium" style={{ color: "var(--text-inverse-soft)" }}>Solar</Link>
              <Link href="/calculators" className="text-sm font-medium" style={{ color: "var(--text-inverse-soft)" }}>Tools &amp; Calculators</Link>
              <Link href="/guides" className="text-sm font-medium" style={{ color: "var(--text-inverse-soft)" }}>Guides</Link>
            </>
          )}
          {nav.map((item) => (
            <Link
              key={item.id}
              href={item.linkTarget}
              className="text-sm font-medium transition-colors"
              style={{ color: activeVertical && item.label.toLowerCase().includes(activeVertical) ? "var(--text-inverse)" : "var(--text-inverse-soft)" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden sm:flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px]" style={{ background: "rgba(255,255,255,0.06)", borderColor: "var(--line-dark)", color: "var(--text-inverse-soft)" }}>
          🔍&nbsp; Search guides &amp; tools
        </div>
      </div>
    </header>
  );
}

export function LogoMark() {
  return (
    <span className="relative inline-block" style={{ width: 26, height: 26, border: "2px solid var(--solar)", borderRadius: 6 }}>
      <span style={{ position: "absolute", left: "50%", top: 2, width: 1.5, height: 20, background: "var(--solar)", transform: "translateX(-50%) rotate(28deg)" }} />
      <span style={{ position: "absolute", left: "50%", top: 2, width: 1.5, height: 20, background: "var(--solar)", transform: "translateX(-50%) rotate(-28deg)" }} />
    </span>
  );
}
