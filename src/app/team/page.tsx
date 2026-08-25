import { db } from "@/db";
import { teamMembers } from "@/db/schema";
import { asc } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const revalidate = 60;
export const metadata = { title: "Contributors — Ridgeline" };

export default async function TeamPage() {
  const members = await db.select().from(teamMembers).orderBy(asc(teamMembers.sortOrder));
  const editorial = members.filter((m) => m.group === "editorial");
  const reviewers = members.filter((m) => m.group === "reviewer");

  return (
    <>
      <SiteHeader />
      <div style={{ background: "var(--storm)" }} className="py-14">
        <div className="wrap-narrow">
          <h1 className="text-4xl" style={{ color: "var(--text-inverse)" }}>The people researching, writing, and reviewing Ridgeline</h1>
        </div>
      </div>

      <div className="wrap-narrow py-14">
        <h2 className="text-2xl mb-6">Editorial team</h2>
        <div className="grid sm:grid-cols-2 gap-5 mb-14">
          {editorial.map((m) => (
            <div key={m.id} className="p-6 rounded-xl border" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
              <div className="w-12 h-12 rounded-full mb-3.5" style={{ background: "var(--sky-light)" }} />
              <h3 className="text-lg">{m.name}</h3>
              <p className="text-[13px] mb-3" style={{ color: "var(--sky-dark)" }}>{m.roleTitle}</p>
              <p className="text-[13.5px]" style={{ color: "var(--text-soft)" }}>{m.bio}</p>
              <div className="flex flex-wrap gap-2 mt-3.5">
                {[m.metaChip1, m.metaChip2].filter(Boolean).map((chip, i) => (
                  <span key={i} className="mono text-[11px] px-2.5 py-1 rounded-full" style={{ background: "var(--paper)", color: "var(--text-soft)" }}>{chip}</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <h2 className="text-2xl mb-6">Contractor reviewers</h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {reviewers.map((m) => (
            <div key={m.id} className="p-6 rounded-xl border" style={{ background: "var(--paper-2)", borderColor: "var(--line)" }}>
              <div className="w-12 h-12 rounded-full mb-3.5" style={{ background: "var(--moss-light)" }} />
              <h3 className="text-lg">{m.name}</h3>
              <p className="text-[13px] mb-3" style={{ color: "var(--moss)" }}>{m.roleTitle}</p>
              <p className="text-[13.5px]" style={{ color: "var(--text-soft)" }}>{m.bio}</p>
              <div className="flex flex-wrap gap-2 mt-3.5">
                {[m.metaChip1, m.metaChip2].filter(Boolean).map((chip, i) => (
                  <span key={i} className="mono text-[11px] px-2.5 py-1 rounded-full" style={{ background: "var(--paper)", color: "var(--text-soft)" }}>{chip}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
