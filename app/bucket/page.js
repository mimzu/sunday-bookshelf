"use client";

// 추천함(받은 추천 쪽지) + 나의 2027 도서 버킷리스트
import { useApp } from "@/components/AppProvider";
import BookCover from "@/components/BookCover";

function Letter({ rec, children }) {
  const app = useApp();
  const book = app.getBook(rec.bookId);
  return (
    <div className={`letter ${rec.status === "done" ? "done" : ""}`}>
      <div className="letter-cover">
        <BookCover book={book} small />
      </div>
      <div className="letter-body">
        <b>{book.title}</b>
        <span className="letter-from">{app.getUser(rec.from).name}의 쪽지</span>
        {rec.note && <span>“{rec.note}”</span>}
        <div className="letter-actions">{children}</div>
      </div>
    </div>
  );
}

export default function BucketPage() {
  const app = useApp();
  const mine = app.recommendations.filter((r) => r.to === app.currentUser);
  const inbox = mine.filter((r) => r.status === "inbox");
  const bucket = mine.filter((r) => r.status === "bucket" || r.status === "done");

  return (
    <>
      <h1 className="page-title">추천함 · 2027 버킷리스트</h1>
      <p className="page-desc">친구들이 보낸 추천 쪽지를 버킷리스트에 담아 보세요.</p>

      <h2 className="section-title">💌 추천함 ({inbox.length})</h2>
      {inbox.length === 0 ? (
        <p className="locked">새 쪽지가 없어요</p>
      ) : (
        <div className="letters">
          {inbox.map((r) => (
            <Letter key={r.id} rec={r}>
              <button className="btn primary" onClick={() => app.setRecommendationStatus(r.id, "bucket")}>
                버킷리스트에 담기
              </button>
              <button className="btn" onClick={() => app.setRecommendationStatus(r.id, "dismissed")}>
                넘기기
              </button>
            </Letter>
          ))}
        </div>
      )}

      <h2 className="section-title">📚 나의 2027 도서 버킷리스트 ({bucket.length})</h2>
      {bucket.length === 0 ? (
        <p className="locked">아직 담긴 책이 없어요</p>
      ) : (
        <div className="letters">
          {bucket.map((r) => (
            <Letter key={r.id} rec={r}>
              <button
                className={`btn ${r.status === "done" ? "" : "primary"}`}
                onClick={() => app.setRecommendationStatus(r.id, r.status === "done" ? "bucket" : "done")}
              >
                {r.status === "done" ? "다 읽음 취소" : "다 읽었어요 ✅"}
              </button>
            </Letter>
          ))}
        </div>
      )}
    </>
  );
}
