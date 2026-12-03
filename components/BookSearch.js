"use client";

// 책 검색 상자. 결과를 누르면 onSelect(book)이 불려요.
// 찾는 책이 없으면 제목·작가를 직접 입력할 수도 있어요.
import { useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import BookCover from "@/components/BookCover";
import { searchBooks } from "@/lib/bookSearch";

export default function BookSearch({ onSelect, placeholder = "책 제목이나 작가로 검색" }) {
  const app = useApp();
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [manual, setManual] = useState(false);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");

  // 입력을 멈추고 0.3초 뒤에 검색 (글자마다 검색하지 않게)
  useEffect(() => {
    if (!q.trim()) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      const found = await searchBooks(q, app.books);
      if (!cancelled) setResults(found.slice(0, 8));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q, app.books]);

  const shown = q.trim() ? results : app.books.slice(-4).reverse(); // 검색 전엔 최근 책 몇 권

  if (manual) {
    return (
      <div className="form">
        <label className="field">
          책 제목
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="예: 일요일의 문장들" autoFocus />
        </label>
        <label className="field">
          작가
          <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="예: 한서윤" />
        </label>
        <div className="row-end">
          <button className="btn ghost" onClick={() => setManual(false)}>
            검색으로 돌아가기
          </button>
          <button
            className="btn primary"
            disabled={!title.trim()}
            onClick={() => onSelect({ id: `c-${Date.now()}`, title: title.trim(), author: author.trim() || "작가 미상" })}
          >
            이 책으로 하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="search">
      <input
        className="search-input"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        autoFocus
        aria-label="책 검색"
      />
      {!q.trim() && <p className="hint">최근에 마을에 꽂힌 책</p>}
      <ul className="search-results">
        {shown.map((b) => (
          <li key={b.id}>
            <button onClick={() => onSelect(b)}>
              <span className="mini-cover">
                <BookCover book={b} small />
              </span>
              <span>
                <b>{b.title}</b>
                <small>{b.author}</small>
              </span>
            </button>
          </li>
        ))}
        {q.trim() && results.length === 0 && <li className="hint">검색 결과가 없어요</li>}
      </ul>
      <button className="link-btn" onClick={() => setManual(true)}>
        찾는 책이 없나요? 직접 입력하기
      </button>
    </div>
  );
}
