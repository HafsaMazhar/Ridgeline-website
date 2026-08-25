import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LeadForm from "@/components/LeadForm";

export const metadata = { title: "Contact — Ridgeline" };

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <div style={{ background: "var(--storm)" }} className="py-14">
        <div className="wrap-narrow">
          <h1 className="text-4xl" style={{ color: "var(--text-inverse)" }}>Contact the Ridgeline editorial team</h1>
        </div>
      </div>
      <div className="wrap-narrow py-14">
        <LeadForm />
      </div>
      <SiteFooter />
    </>
  );
}
