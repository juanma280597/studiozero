import React from "react";

interface AdSlotProps {
  slotId: string;
}

function configuredAd(slotId: string): { clientId: string; slotId: string } | null {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() ?? "";
  const slot = slotId.trim();
  if (!/^ca-pub-\d+$/.test(clientId) || !/^\d+$/.test(slot)) return null;
  return { clientId, slotId: slot };
}

export function AdSlot({ slotId }: AdSlotProps) {
  const ad = configuredAd(slotId);
  if (!ad) return null;

  return (
    <ins
      className="adsbygoogle"
      style={{ display: "block" }}
      data-ad-client={ad.clientId}
      data-ad-slot={ad.slotId}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
