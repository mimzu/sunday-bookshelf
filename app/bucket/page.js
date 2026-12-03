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
        <span className="letter-from">{self ? "내가 담은 책" : `${app.getUser(rec.from).name}의 쪽지`}</span>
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
          <p>추천받은 책을 모아 내년에 읽을 리스트를 만들어요.</p>
        </div>
      </div>
      <HouseNav />

      <h2 className="section-title">💌 추천함 {inbox.length > 0 && `· ${inbox.length}`}</h2>
      {inbox.length === 0 ? (
        <p className="locked">새 쪽지가 없어요. 친구가 추천을 보내면 여기에 도착해요.</p>
      ) : (
        <div className="letters">
          {inbox.map((r) => (
            <Letter key={r.id} rec={r}>
              <button className="btn primary" onClick={() => { app.setRecommendationStatus(r.id, "bucket"); toast("버킷리스트에 담았어요"); }}>
                버킷리스트에 담기
              </button>
              <button className="btn" onClick={() => app.setRecommendationStatus(r.id, "dismissed")}>
                넘기기
              </button>
            </Letter>
          ))}
        </div>
      )}

      <div className="section-head">
        <h2 className="section-title">📚 2027 도서 버킷리스트 · {todo.length + done.length}</h2>
        <button className="btn small" onClick={() => setSearchOpen(true)}>
          ＋ 직접 담기
        </button>
      </div>
      {todo.length + done.length === 0 ? (
        <p className="locked">아직 담긴 책이 없어요. 추천함에서 담거나 직접 담아 보세요.</p>
      ) : (
        <>
          {done.length > 0 && <p className="progress">다 읽은 책 {done.length} / {todo.length + done.length}권</p>}
          <div className="letters">
            {[...todo, ...done].map((r) => (
              <Letter key={r.id} rec={r}>
                {r.status === "done" ? (
                  <span className="chip dark">✅ 다 읽고 서재에 꽂음</span>
                ) : (
                  <>
                    <button className="btn primary" onClick={() => setFinishing(r)}>
                      다 읽었어요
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

      <Sheet open={searchOpen} onClose={() => setSearchOpen(false)} title="버킷리스트에 담을 책">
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
        title="다 읽었어요! 서재에 꽂을까요?"
        onSaved={() => app.setRecommendationStatus(finishing.id, "done")}
      />
    </>
  );
}
