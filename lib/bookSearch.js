// 책 검색: 서버의 /api/books/search(카카오 책 검색)를 먼저 부르고,
// 서버가 없거나 키가 없으면 앱이 가진 책 목록에서 찾아요.
export async function searchBooks(q, catalog) {
  const query = q.trim();
  if (!query) return [];
  try {
    const res = await fetch(`/api/books/search?q=${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = await res.json();
      if (!data.mock && Array.isArray(data.books)) return data.books;
    }
  } catch {
    /* 서버가 없으면 아래에서 목록 검색 */
  }
  const lower = query.toLowerCase();
  return catalog.filter((b) => b.title.toLowerCase().includes(lower) || b.author.toLowerCase().includes(lower));
}
