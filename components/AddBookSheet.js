"use client";

// 책 꽂기 / 고치기 창
// - book 없이 열면: 검색 → 책 고르기 → 정보 입력
// - book을 주면: 바로 정보 입력 (도장 찍고 "내 서재에도 꽂기", 버킷리스트 "다 읽었어요" 등)
// - item을 주면: 이미 꽂힌 책 고치기
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import Sheet from "@/components/Sheet";
import BookSearch from "@/components/BookSearch";
import BookCover from "@/components/BookCover";
import { VISIBILITY } from "@/lib/mockData";
import { useToast } from "@/components/Toast";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export default function AddBookSheet({ open, onClose, book: givenBook, item, onSaved, title }) {
  return (
    <Sheet open={open} onClose={onClose} title={title ?? (item ? "책 정보 고치기" : "내 서재에 책 꽂기")}>
      {/* 열 때마다 입력칸을 새로 시작하도록 key를 줘요 */}
      {open && <AddBookForm key={item?.id ?? givenBook?.id ?? "new"} givenBook={givenBook} item={item} onClose={onClose} onSaved={onSaved} />}
    </Sheet>
  );
}

function AddBookForm({ givenBook, item, onClose, onSaved }) {
  const app = useApp();
  const toast = useToast();
  const [book, setBook] = useState(item ? app.getBook(item.bookId) : givenBook ?? null);
  const [month, setMonth] = useState(item?.month ?? new Date().getMonth() + 1);
  const [rating, setRating] = useState(item?.rating ?? 0);
  const [oneLine, setOneLine] = useState(item?.oneLine ?? "");
  const [visibility, setVisibility] = useState(item?.visibility ?? "public");

  if (!book) return <BookSearch onSelect={setBook} />;

  const already = !item && app.myItemForBook(book.id);

  function save() {
    if (item) {
      app.updateShelfItem(item.id, { month, rating, oneLine: oneLine.trim(), visibility });
      toast("고쳤어요");
    } else {
      app.addShelfItem({ book, month, rating, oneLine: oneLine.trim(), visibility });
      toast(`『${book.title}』을 서재에 꽂았어요 📚`);
    }
    onSaved?.();
    onClose();
  }

  return (
    <div className="form">
      <div className="picked">
        <span className="mini-cover">
          <BookCover book={book} small />
        </span>
        <div>
          <b>{book.title}</b>
          <small>{book.author}</small>
          {!item && !givenBook && (
            <button className="link-btn" onClick={() => setBook(null)}>
              다른 책 고르기
            </button>
          )}
        </div>
      </div>
      {already && <p className="hint">이미 서재에 있는 책이에요. 저장하면 내용이 바뀌어요.</p>}

      <label className="field">
        언제 읽었나요?
        <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
          {MONTHS.map((m) => (
            <option key={m} value={m}>
              {m}월
            </option>
          ))}
        </select>
      </label>

      <div className="field">
        별점 <small>(연말결산 TOP 5에 쓰여요)</small>
        <div className="stars" role="radiogroup" aria-label="별점">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n}점`}
              className={n <= rating ? "on" : ""}
              onClick={() => setRating(rating === n ? 0 : n)}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <label className="field">
        한 줄 평
        <input value={oneLine} onChange={(e) => setOneLine(e.target.value)} maxLength={40} placeholder="예: 지하철에서 내릴 역 지나침" />
        <small className="count">{oneLine.length}/40</small>
      </label>

      <label className="field">
        공개 범위
        <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
          {Object.entries(VISIBILITY).map(([key, v]) => (
            <option key={key} value={key}>
              {v.icon} {v.label}
            </option>
          ))}
        </select>
      </label>

      <div className="row-end">
        <button className="btn ghost" onClick={onClose}>
          취소
        </button>
        <button className="btn primary" onClick={save}>
          {item ? "저장" : "서재에 꽂기"}
        </button>
      </div>
    </div>
  );
}
