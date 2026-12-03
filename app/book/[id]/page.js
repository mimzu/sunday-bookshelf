// 책 한 권 페이지: /book/책id
// 주소에서 id를 읽는 부분은 화면을 연 뒤에야 알 수 있어서 <Suspense>로 감싸요.
import { Suspense } from "react";
import BookView from "@/components/BookView";

export default function BookPage() {
  return (
    <Suspense fallback={<p className="locked">책을 펼치는 중…</p>}>
      <BookView />
    </Suspense>
  );
}
