// ─────────────────────────────────────────────
// 책 검색 API: /api/books/search?q=책제목
// 서버에서 카카오 책 검색 API를 불러서, API 키가 브라우저에 노출되지 않게 해요.
// .env.local 파일에 KAKAO_REST_API_KEY를 넣으면 동작해요.
// ─────────────────────────────────────────────

import { books as mockBooks } from "@/lib/mockData";

export async function GET(request) {
  const q = request.nextUrl.searchParams.get("q")?.trim();
  if (!q) return Response.json({ books: [] });

  const key = process.env.KAKAO_REST_API_KEY;

  // 키가 아직 없으면 목업 책에서 찾아서 돌려줘요 (화면 개발용)
  if (!key) {
    const books = mockBooks.filter((b) => b.title.includes(q) || b.author.includes(q));
    return Response.json({ books, mock: true });
  }

  const url = `https://dapi.kakao.com/v3/search/book?target=title&size=10&query=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: { Authorization: `KakaoAK ${key}` } });
  if (!res.ok) {
    return Response.json({ error: "책 검색에 실패했어요" }, { status: 502 });
  }

  const data = await res.json();
  // 우리 앱에서 쓰기 좋은 모양으로 정리해요
  const books = data.documents.map((d) => ({
    id: d.isbn.split(" ").pop() || d.isbn, // ISBN13을 id로 사용
    title: d.title,
    author: d.authors.join(", "),
    publisher: d.publisher,
    cover: d.thumbnail || null,
  }));
  return Response.json({ books });
}
