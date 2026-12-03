"use client";

// ─────────────────────────────────────────────
// 책 카드: 앞면은 표지, 누르면 뒤집혀서 흰 종이(뒷면)가 나와요.
// 뒷면에는 한 줄 평, 도장, 후기 신청/박제가 있어요.
// ─────────────────────────────────────────────

import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import BookCover from "@/components/BookCover";
import { VISIBILITY } from "@/lib/mockData";
import styles from "./BookCard.module.css";

export default function BookCard({ item }) {
  const app = useApp();
  const [flipped, setFlipped] = useState(false);
  const [draft, setDraft] = useState("");

  const book = app.getBook(item.bookId);
  const isMine = item.userId === app.currentUser;

  // 이 카드에 찍힌 도장들
  const itemStamps = app.stamps.filter((s) => s.itemId === item.id);
  const iStamped = itemStamps.some((s) => s.userId === app.currentUser);

  // 후기 신청 / 박제된 후기
  const requests = app.reviewRequests.filter((r) => r.itemId === item.id);
  const iRequested = requests.some((r) => r.userId === app.currentUser);
  const review = app.reviews[item.id];
  const reviewVisible = review && app.canViewLevel(item.userId, review.visibility);

  // 도장 찍은 사람 이름: 그 사람이 '도장 공개'를 막아 뒀으면 익명으로 보여요
  function stampName(userId) {
    if (userId === app.currentUser) return app.getUser(userId).name;
    const level = app.settingsOf(userId).stamps;
    return app.canViewLevel(userId, level) ? app.getUser(userId).name : "익명";
  }

  // 버튼을 눌렀을 때 카드가 같이 뒤집히지 않게 막아요
  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };

  return (
    <div
      className={`${styles.card} ${flipped ? styles.flipped : ""}`}
      onClick={() => setFlipped(!flipped)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && setFlipped(!flipped)}
      aria-label={`${book.title} 카드 뒤집기`}
    >
      <div className={styles.inner}>
        {/* ── 앞면: 표지 ── */}
        <div className={styles.front}>
          <BookCover book={book} />
          {itemStamps.length > 0 && <span className={styles.badge}>🔴 {itemStamps.length}</span>}
          {isMine && <span className={styles.visibility}>{VISIBILITY[item.visibility].icon}</span>}
          {isMine && requests.length > 0 && !review && (
            <span className={styles.waiting}>💌 {requests.length}명 기다려요</span>
          )}
        </div>

        {/* ── 뒷면: 흰 종이 ── */}
        <div className={styles.back}>
          <p className={styles.meta}>
            {book.title} · {book.author}
          </p>
          <p className={styles.month}>{item.month}월에 읽음</p>
          <p className={styles.oneLine}>“{item.oneLine}”</p>

          {/* 도장 칸 */}
          <div className={styles.stampArea}>
            {itemStamps.length === 0 && <span className={styles.empty}>아직 도장이 없어요</span>}
            {itemStamps.map((s) => (
              <span key={s.userId} className={styles.stamp}>
                {stampName(s.userId)}
              </span>
            ))}
          </div>

          {/* 박제된 후기 */}
          {reviewVisible && (
            <div className={styles.memo}>
              <span className={styles.tape} />
              <p>{review.text}</p>
              {review.requestedBy.length > 0 && (
                <small>
                  {review.requestedBy.map(stampName).join(", ")} 님의 신청으로 박제됨
                </small>
              )}
            </div>
          )}

          {/* 내 카드: 후기 쓰기 */}
          {isMine && !review && requests.length > 0 && (
            <div className={styles.write} onClick={(e) => e.stopPropagation()}>
              <p>💌 {requests.map((r) => stampName(r.userId)).join(", ")} 님이 후기를 기다려요</p>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="후기를 남기면 카드에 박제돼요"
                rows={3}
              />
              <button disabled={!draft.trim()} onClick={() => app.writeReview(item.id, draft.trim())}>
                후기 박제하기
              </button>
            </div>
          )}

          {/* 다른 사람 카드: 도장 / 후기 신청 */}
          {!isMine && (
            <div className={styles.actions}>
              <button className={iStamped ? styles.on : ""} onClick={stop(() => app.toggleStamp(item.id))}>
                🖍 {iStamped ? "도장 찍었어요" : "나도 읽었어"}
              </button>
              {!review && app.canRequestReview(item) && (
                <button className={iRequested ? styles.on : ""} onClick={stop(() => app.toggleReviewRequest(item.id))}>
                  🙋 {iRequested ? "후기 신청함" : "후기 궁금해요!"}
                </button>
              )}
            </div>
          )}

          {/* 내 카드: 이 책만 공개 범위 바꾸기 */}
          {isMine && (
            <label className={styles.visSelect} onClick={(e) => e.stopPropagation()}>
              공개 범위
              <select value={item.visibility} onChange={(e) => app.setItemVisibility(item.id, e.target.value)}>
                {Object.entries(VISIBILITY).map(([key, v]) => (
                  <option key={key} value={key}>
                    {v.icon} {v.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
