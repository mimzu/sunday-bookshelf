"use client";

// 책 추천 쪽지 보내기
// - to를 주면 그 사람에게 (책은 검색해서 고름)
// - book을 주면 그 책을 (받을 사람을 친구 중에서 고름)
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import Sheet from "@/components/Sheet";
import BookSearch from "@/components/BookSearch";
import BookCover from "@/components/BookCover";
import { useToast } from "@/components/Toast";

export default function RecommendSheet({ open, onClose, to, book }) {
  return (
    <Sheet open={open} onClose={onClose} title="💌 책 추천 쪽지">
      {open && <RecommendForm key={`${to}-${book?.id}`} to={to} book={book} onClose={onClose} />}
    </Sheet>
  );
}

function RecommendForm({ to: givenTo, book: givenBook, onClose }) {
  const app = useApp();
  const toast = useToast();
  const [book, setBook] = useState(givenBook ?? null);
  const [to, setTo] = useState(givenTo ?? "");
  const [note, setNote] = useState("");

  // 추천을 받을 수 있는 사람들 (상대 설정 기준, 보통 맞팔 친구)
  const candidates = app.users.filter((u) => app.canRecommendTo(u.id));

  if (!book) return <BookSearch onSelect={setBook} placeholder="추천할 책 검색" />;

  return (
    <div className="form">
      <div className="picked">
        <span className="mini-cover">
          <BookCover book={book} small />
        </span>
        <div>
          <b>{book.title}</b>
          <small>{book.author}</small>
          {!givenBook && (
            <button className="link-btn" onClick={() => setBook(null)}>
              다른 책 고르기
            </button>
          )}
        </div>
      </div>

      {!givenTo && (
        <label className="field">
          누구에게 보낼까요?
          {candidates.length === 0 ? (
            <small>추천은 서로 팔로우한 친구에게 보낼 수 있어요. 아직 친구가 없어요.</small>
          ) : (
            <select value={to} onChange={(e) => setTo(e.target.value)}>
              <option value="">친구 고르기</option>
              {candidates.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          )}
        </label>
      )}

      <label className="field">
        쪽지 한 줄
        <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={40} placeholder="예: 이거 읽고 같이 울자" />
      </label>

      <div className="row-end">
        <button className="btn ghost" onClick={onClose}>
          취소
        </button>
        <button
          className="btn primary"
          disabled={!to}
          onClick={() => {
            app.recommend(to, book, note.trim());
            toast(`${app.getUser(to).name}님 우편함에 쪽지를 넣었어요 💌`);
            onClose();
          }}
        >
          보내기
        </button>
      </div>
    </div>
  );
}
