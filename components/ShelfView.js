"use client";

// 한 사람의 책장 화면: /shelf/닉네임 (주소의 닉네임은 useParams로 읽어요)
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import Shelf from "@/components/Shelf";
import BookCover from "@/components/BookCover";

export default function ShelfView() {
  const { nickname } = useParams();
  const app = useApp();
  const owner = app.getUser(nickname);
  const [showForm, setShowForm] = useState(false);
  const [bookId, setBookId] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  if (!owner) return <p className="locked">그런 서재는 없어요 🥲</p>;

  const isMe = owner.id === app.currentUser;
  const following = app.isFollowing(app.currentUser, owner.id);
  const friend = app.isFriend(app.currentUser, owner.id);

  // 이 사람의 2027 버킷리스트 (공개 범위에 따라)
  const bucketVisible = app.canViewLevel(owner.id, app.settingsOf(owner.id).bucket);
  const bucket = app.recommendations.filter((r) => r.to === owner.id && (r.status === "bucket" || r.status === "done"));

  function send() {
    app.recommend(owner.id, bookId, note);
    setShowForm(false);
    setBookId("");
    setNote("");
    setSent(true);
  }

  return (
    <>
      <Link href="/" className="back">← 마을로</Link>
      <div className="profile">
        <div>
          <h1>
            {owner.name}의 서재 {friend && <small className="tag">👥 친구</small>}
          </h1>
          <p>{owner.bio}</p>
        </div>
        {!isMe && (
          <div className="profile-actions">
            <button className={`btn ${following ? "" : "primary"}`} onClick={() => app.toggleFollow(owner.id)}>
              {following ? "팔로잉 · 마을 주민" : "팔로우하고 마을에 초대"}
            </button>
            {app.canRecommendTo(owner.id) && (
              <button className="btn" onClick={() => setShowForm(!showForm)}>
                💌 책 추천하기
              </button>
            )}
          </div>
        )}
      </div>

      {!isMe && !app.canRecommendTo(owner.id) && (
        <p className="notice">책 추천은 서로 팔로우하면 보낼 수 있어요.</p>
      )}
      {sent && <p className="notice">추천 쪽지를 보냈어요! {owner.name}님 추천함에 도착했어요 💌</p>}

      {showForm && (
        <div className="panel form">
          {/* 지금은 목업 책 목록에서 고르고, 나중에 책 검색(/api/books/search)으로 바꿔요 */}
          <select value={bookId} onChange={(e) => setBookId(e.target.value)}>
            <option value="">추천할 책 고르기</option>
            {app.books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title} · {b.author}
              </option>
            ))}
          </select>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="쪽지 한 줄 (예: 이거 읽고 같이 울자)" />
          <button className="btn primary" disabled={!bookId} onClick={send}>
            추천 보내기
          </button>
        </div>
      )}

      {/* 서재 안: 따뜻한 조명 아래 책장 */}
      <div className="study">
        <Shelf ownerId={owner.id} showOwner={false} />
      </div>

      <h2 className="section-title">2027 도서 버킷리스트</h2>
      {!bucketVisible ? (
        <p className="locked">🔒 버킷리스트는 비공개예요</p>
      ) : bucket.length === 0 ? (
        <p className="locked">아직 담긴 책이 없어요</p>
      ) : (
        <div className="letters">
          {bucket.map((r) => {
            const book = app.getBook(r.bookId);
            return (
              <div key={r.id} className={`letter ${r.status === "done" ? "done" : ""}`}>
                <div className="letter-cover">
                  <BookCover book={book} small />
                </div>
                <div className="letter-body">
                  <b>{book.title}</b>
                  <span className="letter-from">{app.getUser(r.from).name} 추천 {r.status === "done" && "· 다 읽음 ✅"}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
