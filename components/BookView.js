"use client";

// 책 한 권 페이지: /book/책id
// 이 책을 읽은 이웃들과 후기를 한곳에 모아 보여줘요. 새 이웃을 만나는 통로이기도 해요.
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import BookCover from "@/components/BookCover";
import AddBookSheet from "@/components/AddBookSheet";
import RecommendSheet from "@/components/RecommendSheet";
import { useToast } from "@/components/Toast";
import { stars } from "@/lib/format";

export default function BookView() {
  const { id } = useParams();
  const app = useApp();
  const toast = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [recOpen, setRecOpen] = useState(false);

  const book = app.getBook(id);
  if (!book) return <p className="locked">그런 책은 마을에 없어요 🥲</p>;

  // 내가 볼 수 있는 서재에 꽂힌 이 책들
  const readers = app.users
    .flatMap((u) => (app.visibleShelf(u.id) ?? []).filter((i) => i.bookId === book.id))
    .sort((a, b) => (a.userId === app.me ? -1 : b.userId === app.me ? 1 : 0));
  const reviews = readers.filter((i) => app.reviews[i.id] && app.canViewLevel(i.userId, app.reviews[i.id].visibility));
  const mine = app.myItemForBook(book.id);
  const rated = readers.filter((i) => i.rating > 0);
  const avg = rated.length ? rated.reduce((s, i) => s + i.rating, 0) / rated.length : 0;

  return (
    <>
      <button className="back" onClick={() => history.back()}>
        ← 뒤로
      </button>
      <div className="book-hero">
        <div className="book-hero-cover">
          <BookCover book={book} />
        </div>
        <div>
          <h1 className="page-title">{book.title}</h1>
          <p className="page-desc">{book.author}</p>
          <p className="book-stats">
            이웃 {readers.length}명이 읽었어요{avg > 0 && ` · 평균 ${avg.toFixed(1)}점`}
          </p>
          <div className="btn-row">
            {mine ? (
              <span className="chip">📚 내 서재에 있어요</span>
            ) : (
              <button className="btn primary" onClick={() => setAddOpen(true)}>
                🖍 나도 읽었어 · 서재에 꽂기
              </button>
            )}
            {!mine &&
              (app.inBucket(book.id) ? (
                <span className="chip">📋 버킷리스트에 있어요</span>
              ) : (
                <button className="btn" onClick={() => { app.addToBucket(book); toast("2027 버킷리스트에 담았어요"); }}>
                  📚 버킷리스트에 담기
                </button>
              ))}
            <button className="btn" onClick={() => setRecOpen(true)}>
              💌 친구에게 추천
            </button>
          </div>
        </div>
      </div>

      <h2 className="section-title">이 책을 읽은 이웃</h2>
      {readers.length === 0 ? (
        <p className="locked">아직 이 책을 꽂은 이웃이 없어요. 첫 번째가 되어 보세요!</p>
      ) : (
        <ul className="reader-list">
          {readers.map((i) => (
            <li key={i.id}>
              <Link href={`/shelf/${i.userId}`}>
                <b>{app.getUser(i.userId).name}</b>
                {i.userId === app.me && " (나)"}
              </Link>
              <span className="reader-meta">
                {i.month}월{i.rating > 0 && <span className="gold"> {stars(i.rating)}</span>}
              </span>
              {i.oneLine && <span className="reader-line">“{i.oneLine}”</span>}
            </li>
          ))}
        </ul>
      )}

      <h2 className="section-title">후기 모음 {reviews.length > 0 && `· ${reviews.length}`}</h2>
      {reviews.length === 0 ? (
        <p className="locked">아직 박제된 후기가 없어요. 이 책을 읽은 이웃의 카드에서 &ldquo;후기 궁금해요!&rdquo;를 눌러 보세요.</p>
      ) : (
        <div className="memo-grid">
          {reviews.map((i) => (
            <div key={i.id} className="memo">
              <span className="tape" />
              <p>{app.reviews[i.id].text}</p>
              <small>
                — <Link href={`/shelf/${i.userId}`}>{app.getUser(i.userId).name}</Link>
              </small>
            </div>
          ))}
        </div>
      )}

      <AddBookSheet open={addOpen} onClose={() => setAddOpen(false)} book={book} />
      <RecommendSheet open={recOpen} onClose={() => setRecOpen(false)} book={book} />
    </>
  );
}
