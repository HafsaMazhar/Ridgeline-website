import { notFound } from "next/navigation";
import { db } from "@/db";
import { legalPages } from "@/db/schema";
import { eq } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const revalidate = 60;

export default async function LegalPageRenderer({ slug }: { slug: string }) {
  const [page] = await db.select().from(legalPages).where(eq(legalPages.slug, slug)).limit(1);
  if (!page) notFound();
  return (
    <>
      <SiteHeader />
      <div style={{ background: "var(--storm)" }} className="py-12">
        <div className="wrap-narrow"><h1 className="text-4xl" style={{ color: "var(--text-inverse)" }}>{page.title}</h1></div>
      </div>
      <article className="wrap-narrow py-12 prose max-w-none" dangerouslySetInnerHTML={{ __html: page.body }} />
      <SiteFooter />
    </>
  );
}
