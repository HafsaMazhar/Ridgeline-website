import Link from "next/link";
import { getFooterItems } from "@/lib/site-data";

export default async function SiteFooter() {
  const grouped = await getFooterItems();
  const groups = Array.from(grouped.entries());

  return (
    <footer className="mt-16 pt-12 pb-6" style={{ background: "var(--storm)", color: "var(--text-inverse-soft)" }}>
      <div className="wrap">
        {groups.length > 0 && (
          <div className="grid gap-8 pb-10" style={{ gridTemplateColumns: `repeat(${Math.min(groups.length, 4)}, 1fr)` }}>
            {groups.map(([group, items]) => (
              <div key={group}>
                <div className="mono text-[11px] uppercase tracking-wide mb-3" style={{ color: "var(--text-inverse-soft)" }}>{group}</div>
                <ul className="space-y-2">
                  {items.map((item) => (
                    <li key={item.id}>
                      <Link href={item.linkTarget} className="text-[13px] hover:opacity-100 opacity-80">{item.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        <div className="flex justify-between flex-wrap gap-2.5 text-[11.5px] border-t pt-6" style={{ borderColor: "var(--line-dark)" }}>
          <span>© {new Date().getFullYear()} Ridgeline. All cost data is informational, not a quote or tax advice.</span>
          <span>This site contains affiliate links and display advertising — see our <Link href="/affiliate-disclosure" className="underline">affiliate disclosure</Link>.</span>
        </div>
      </div>
    </footer>
  );
}
