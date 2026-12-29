"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface AdSlotProps {
  slot?: string;
  format?: string;
  className?: string;
  minHeight?: number;
  label?: string;
}

/**
 * AdSense-ready slot.
 * Set NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX and per-placement slot IDs
 * (NEXT_PUBLIC_ADSENSE_SLOT_TOP, _SIDEBAR, _IN_ARTICLE) to activate live ads.
 * Until then, a clearly labelled non-clickable placeholder is shown so layout never shifts.
 */
export function AdSlot({
  slot,
  format = "auto",
  className = "",
  minHeight = 90,
  label = "Advertisement",
}: AdSlotProps) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-1350030335514411";
  const fallbackSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT;
  const slotId = slot || fallbackSlot;

  useEffect(() => {
    if (!client || !slotId) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // Ad blockers / not yet loaded — fail silently
    }
  }, [client, slotId]);

  if (!client || !slotId) return null;

  return (
    <div className={`w-full ${className}`} aria-label={label}>
      <div className="text-[10px] uppercase tracking-widest text-slate-400 text-center mb-1 font-medium">
        {label}
      </div>
      {client && slotId ? (
        <ins
          className="adsbygoogle block w-full"
          style={{ display: "block", minHeight }}
          data-ad-client={client}
          data-ad-slot={slotId}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      ) : (
        <div
          className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-100/70 flex flex-col items-center justify-center text-slate-400 select-none"
          style={{ minHeight }}
        >
          <span className="text-xs font-medium text-slate-400">Ad Space</span>
          <span className="text-[10px] text-slate-400/80 mt-0.5">Google AdSense Ready</span>
        </div>
      )}
    </div>
  );
}
