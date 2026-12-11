"use client";

import { useEffect } from "react";
import { siteConfig } from "@/config/site";

interface AdSlotProps {
  slotId?: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
  label?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * CLS(레이아웃 밀림) 방지 및 안전한 AdSense 슬롯 컴포넌트.
 * - NEXT_PUBLIC_ADSENSE_PUBLISHER_ID가 설정되고 slotId가 전달되면 실제 AdSense 광고를 렌더링합니다.
 * - 아직 승인 전(미설정)이면 프로덕션에서는 깨진 박스를 보이지 않고 깔끔하게 숨깁니다.
 */
export function AdSlot({
  slotId,
  format = "auto",
  className = "",
  label = "Advertisement",
}: AdSlotProps) {
  const publisherId = siteConfig.adsensePublisherId;

  useEffect(() => {
    if (!publisherId || !slotId) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push during React strict mode hydration
    }
  }, [publisherId, slotId]);

  if (!publisherId || !slotId) {
    return null;
  }

  return (
    <div
      className={`my-6 flex flex-col items-center justify-center rounded-xl border border-slate-200/70 bg-slate-50/60 p-3 ${className}`}
    >
      <span className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-slate-400">
        {label}
      </span>
      <ins
        className="adsbygoogle block w-full min-h-[100px]"
        data-ad-client={publisherId}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
