// 연말결산 페이지: /recap/닉네임
import { Suspense } from "react";
import RecapView from "@/components/RecapView";

export default function RecapPage() {
  return (
    <Suspense fallback={<p className="locked">결산을 정리하는 중…</p>}>
      <RecapView />
    </Suspense>
  );
}
