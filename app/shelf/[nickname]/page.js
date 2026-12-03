// 한 사람의 책장 페이지: /shelf/닉네임
// 주소에서 닉네임을 읽는 부분은 화면을 연 뒤에야 알 수 있어서 <Suspense>로 감싸요.
import { Suspense } from "react";
import ShelfView from "@/components/ShelfView";

export default function ShelfPage() {
  return (
    <Suspense fallback={<p className="locked">책장을 펼치는 중…</p>}>
      <ShelfView />
    </Suspense>
  );
}
