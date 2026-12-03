"use client";

// 내 집 > 버킷리스트: 받은 추천 쪽지(추천함) + 나의 2027 도서 버킷리스트
// 다 읽으면 "다 읽었어요" → 서재에 꽂기 → 버킷리스트에서 ✅ 로 바뀌어요.
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import BookCover from "@/components/BookCover";
import HouseNav from "@/components/HouseNav";
import Sheet from "@/components/Sheet";
import BookSearch from "@/components/BookSearch";
import AddBookSheet from "@/components/AddBookSheet";
import { useToast } from "@/components/Toast";

function Letter({ rec, children }) {
  const app = useApp();
  const book = app.getBook(rec.bookId);
  const self = rec.from === rec.to;
  return (
    <div className={`letter ${rec.status === "done" ? "done" : ""}`}>
      <Link href={`/book/${book.id}`} className="letter-cover" aria-label={`${book.title} 책 페이지`}>
        <BookCover book={book} small />
      </Link>
      <div className="letter-body">
        <b>{book.title}</b>
        <span className="letter-from">{self ? "내가 추가" : `${app.getUser(rec.from).name} 추천`}</span>
        {rec.note && <span>“{rec.note}”</span>}
        <div className="letter-actions">{children}</div>
      </div>
    </div>
  );
}

export default function BucketPage() {
  const app = useApp();
  const toast = useToast();
  const [searchOpen, setSearchOpen] = useState(false);
  const [finishing, setFinishing] = useState(null); // 다 읽은 추천

  const mine = app.recommendations.filter((r) => r.to === app.me);
  const inbox = mine.filter((r) => r.status === "inbox" && r.from !== app.me);
  const todo = mine.filter((r) => r.status === "bucket");
  const done = mine.filter((r) => r.status === "done");

  return (
    <>
      <div className="profile">
        <div>
          <h1>내 집</h1>
          <p>내년에 읽고 싶은 책을 모아 두는 곳이에요.</p>
        </div>
      </div>
      <HouseNav />

      <h2 className="section-title">받은 추천 {inbox.length > 0 && inbox.length}</h2>
      {inbox.length === 0 ? (
        <p className="locked">아직 받은 추천이 없어요.</p>
      ) : (
        <div className="letters">
          {inbox.map((r) => (
            <Letter key={r.id} rec={r}>
              <button className="btn primary" onClick={() => { app.setRecommendationStatus(r.id, "bucket"); toast("버킷리스트에 담았어요"); }}>
                담기
              </button>
              <button className="btn" onClick={() => app.setRecommendationStatus(r.id, "dismissed")}>
                넘기기
              </button>
            </Letter>
          ))}
        </div>
      )}

      <div className="section-head">
        <h2 className="section-title">2027 버킷리스트 {todo.length + done.length}</h2>
        <button className="btn small" onClick={() => setSearchOpen(true)}>
          ＋ 추가
        </button>
      </div>
      {todo.length + done.length === 0 ? (
        <p className="locked">내년에 읽고 싶은 책을 추가해 보세요.</p>
      ) : (
        <>
          {done.length > 0 && <p className="progress">{done.length} / {todo.length + done.length}권 읽음</p>}
          <div className="letters">
            {[...todo, ...done].map((r) => (
              <Letter key={r.id} rec={r}>
                {r.status === "done" ? (
                  <span className="chip dark">다 읽음 ✓</span>
                ) : (
                  <>
                    <button className="btn primary" onClick={() => setFinishing(r)}>
                      다 읽음
                    </button>
                    <button className="btn" onClick={() => app.setRecommendationStatus(r.id, "dismissed")}>
                      빼기
                    </button>
                  </>
                )}
              </Letter>
            ))}
          </div>
        </>
      )}

      <Sheet open={searchOpen} onClose={() => setSearchOpen(false)} title="버킷리스트에 추가">
        {searchOpen && (
          <BookSearch
            onSelect={(book) => {
              app.addToBucket(book);
              setSearchOpen(false);
              toast(`『${book.title}』을 버킷리스트에 담았어요`);
            }}
          />
        )}
      </Sheet>

      {/* 다 읽었으면 서재에 꽂고, 버킷리스트에는 ✅ 표시 */}
      <AddBookSheet
        open={!!finishing}
        onClose={() => setFinishing(null)}
        book={finishing ? app.getBook(finishing.bookId) : null}
        title="다 읽었어요! 서재에 추가할까요?"
        onSaved={() => app.setRecommendationStatus(finishing.id, "done")}
      />
    </>
  );
}
