import { getAdSlot } from "@/lib/site-data";

const DIMENSIONS: Record<string, string> = {
  post_scroll: "728×90 desktop / 320×100 mobile",
  in_feed: "728×90 desktop / 320×100 mobile",
  sidebar_rail: "300×600 desktop rail",
  mobile_sticky: "320×50 mobile sticky anchor",
};

export default async function AdSlot({ placement }: { placement: "post_scroll" | "in_feed" | "sidebar_rail" | "mobile_sticky" }) {
  const slot = await getAdSlot(placement);
  if (slot && slot.enabled === false) return null;

  return (
    <div className="ad-slot my-6">
      <div className="lab">Advertisement</div>
      <div className="dims">{DIMENSIONS[placement] ?? "In-content unit"}</div>
      {slot?.adNetworkTag && (
        // eslint-disable-next-line react/no-danger
        <div dangerouslySetInnerHTML={{ __html: slot.adNetworkTag }} />
      )}
    </div>
  );
}
