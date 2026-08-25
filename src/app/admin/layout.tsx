import { redirect } from "next/navigation";
import { getSession, canAccessPanel, ROLE_LABELS } from "@/lib/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const panels = [
    { key: "dashboard", label: "Dashboard", href: "/admin" },
    { key: "guides", label: "Guides", href: "/admin/guides" },
    { key: "pillars", label: "Pillar Pages", href: "/admin/pillar-pages" },
    { key: "calculators", label: "Calculators", href: "/admin/calculators" },
    { key: "comparisons", label: "Comparisons", href: "/admin/comparisons" },
    { key: "providers", label: "Provider Directory", href: "/admin/providers" },
    { key: "locations", label: "Cities & Providers", href: "/admin/cities" },
    { key: "team", label: "Team", href: "/admin/team" },
    { key: "leads", label: "Leads", href: "/admin/leads" },
    { key: "media", label: "Media Library", href: "/admin/media" },
    { key: "ads", label: "Ad Slots", href: "/admin/ad-slots" },
    { key: "pages", label: "Nav & Footer", href: "/admin/nav-footer" },
    { key: "roles", label: "Users & Roles", href: "/admin/users" },
    { key: "settings", label: "Site Settings", href: "/admin/settings" },
  ].filter((p) => canAccessPanel(session.role, p.key));

  return (
    <div className="min-h-screen flex" style={{ background: "var(--paper)" }}>
      <AdminSidebar panels={panels} userName={session.name} roleLabel={ROLE_LABELS[session.role]} />
      <main className="flex-1 p-8 max-w-6xl">{children}</main>
    </div>
  );
}
