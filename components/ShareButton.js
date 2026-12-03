"use client";

// 링크 복사 버튼. 복사가 막힌 환경이면 주소를 직접 고를 수 있게 창을 띄워요.
import { useState } from "react";
import Sheet from "@/components/Sheet";
import { useToast } from "@/components/Toast";

// 배포하면 .env에 NEXT_PUBLIC_SITE_URL=https://내도메인 을 넣어 주세요.
export function siteUrl(path) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== "undefined" ? window.location.origin : "");
  return base.replace(/\/$/, "") + path;
}

export default function ShareButton({ path, label = "🔗 링크 복사", className = "btn" }) {
  const toast = useToast();
  const [fallback, setFallback] = useState(false);
  const url = siteUrl(path);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast("링크를 복사했어요. 유튜브 댓글에 붙여 넣어 보세요!");
    } catch {
      setFallback(true);
    }
  }

  return (
    <>
      <button className={className} onClick={copy}>
        {label}
      </button>
      <Sheet open={fallback} onClose={() => setFallback(false)} title="링크 복사">
        <p className="sheet-text">아래 주소를 길게 누르거나 전체 선택해서 복사해 주세요.</p>
        <input className="search-input" readOnly value={url} onFocus={(e) => e.target.select()} aria-label="서재 주소" />
      </Sheet>
    </>
  );
}
