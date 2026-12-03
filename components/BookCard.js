"use client";

// ─────────────────────────────────────────────
// 책 카드: 앞면은 표지, 누르면 뒤집혀서 흰 종이(뒷면)가 나와요.
// 뒷면에는 꼭 필요한 것만(한 줄 평, 도장, 버튼 두 개) 두고,
// 후기 읽기·쓰기 같은 긴 작업은 "자세히"를 눌러 큰 창(ItemSheet)에서 해요.
// ─────────────────────────────────────────────

import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import BookCover from "@/components/BookCover";
import ItemSheet from "@/components/ItemSheet";
import AddBookSheet from "@/components/AddBookSheet";
import { useStampName } from "@/components/useStampName";
import { VISIBILITY } from "@/lib/mockData";
import { stars } from "@/lib/format";
import styles from "./BookCard.module.css";

const MAX_STAMPS = 3; // 뒷면에는 도장 3개까지만, 나머지는 +n

export default function BookCard({ item }) {
  const app = useApp();
  const stampName = useStampName();
  const [flipped, setFlipped] = useState(false);
  const [detail, setDetail] = useState(false);
  const [askAdd, setAskAdd] = useState(false); // "내 서재에도 꽂을까요?" 물어보는 중
  const [addOpen, setAddOpen] = useState(false);

  const book = app.getBook(item.bookId);
  const isMine = item.userId === app.me;

  const itemStamps = app.stamps.filter((s) => s.itemId === item.id && !app.isBlocked(app.me, s.userId));
  const iStamped = itemStamps.some((s) => s.userId === app.me);
  const requests = app.reviewRequests.filter((r) => r.itemId === item.id);
  const iRequested = requests.some((r) => r.userId === app.me);
  const review = app.reviews[item.id];
  const reviewVisible = review && app.canViewLevel(item.userId, review.visibility);
  const inMyShelf = !!app.myItemForBook(book.id);
  const tab = flipped ? 0 : -1; // 뒤집힌 쪽만 키보드로 갈 수 있게

  function stamp() {
    const added = app.toggleStamp(item.id);
    setAskAdd(added && !inMyShelf);
  }

  return (
    <>
      <div className={`${styles.card} ${flipped ? styles.flipped : ""}`}>
        <div className={styles.inner}>
          {/* ── 앞면: 표지 (누르면 뒤집기) ── */}
          <button className={styles.front} onClick={() => setFlipped(true)} aria-label={`${book.title} 카드 뒤집기`} tabIndex={flipped ? -1 : 0}>
            <BookCover book={book} />
            {itemStamps.length > 0 && (
              <span className={styles.badge} title={`도장 ${itemStamps.length}개`}>
                {itemStamps.length}
              </span>
            )}
            {isMine && item.visibility !== "public" && (
              <span className={styles.visibility} title={VISIBILITY[item.visibility].label}>
                {VISIBILITY[item.visibility].icon}
              </span>
            )}
            {reviewVisible && (
              <span className={styles.pin} title="후기 있음">
                후기
              </span>
            )}
            {isMine && requests.length > 0 && !review && <span className={styles.waiting}>후기 요청 {requests.length}</span>}
          </button>

          {/* ── 뒷면: 흰 종이 ── */}
          <div className={styles.back} aria-hidden={!flipped}>
            <div className={styles.backTop}>
              <p className={styles.meta}>
                {item.month}월 {item.rating > 0 && <span className={styles.stars}>{stars(item.rating)}</span>}
              </p>
              <button
                className={styles.flipBack}
                onClick={() => {
                  setFlipped(false);
                  setAskAdd(false);
                }}
                aria-label="표지로 돌아가기"
                title="표지로"
                tabIndex={tab}
              >
                ↩
              </button>
            </div>
            {item.oneLine && <p className={styles.oneLine}>“{item.oneLine}”</p>}

            <div className={styles.stampArea}>
              {itemStamps.length === 0 && <span className={styles.empty}>아직 도장이 없어요</span>}
              {itemStamps.slice(0, MAX_STAMPS).map((s) => (
                <span key={s.userId} className={styles.stamp}>
                  {stampName(s.userId)}
                </span>
              ))}
              {itemStamps.length > MAX_STAMPS && <span className={styles.more}>+{itemStamps.length - MAX_STAMPS}</span>}
            </div>

            {reviewVisible && <p className={styles.reviewPeek}>{review.text}</p>}

            {askAdd ? (
              <div className={styles.ask}>
                <p>내 서재에도 추가할까요?</p>
                <div>
                  <button
                    tabIndex={tab}
                    onClick={() => {
                      setAskAdd(false);
                      setAddOpen(true);
                    }}
                  >
                    추가
                  </button>
                  <button tabIndex={tab} onClick={() => setAskAdd(false)}>
                    다음에
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.actions}>
                {!isMine && (
                  <button tabIndex={tab} className={iStamped ? styles.on : ""} onClick={stamp}>
                    {iStamped ? "읽음 ✓" : "나도 읽었어"}
                  </button>
                )}
                {!isMine && !review && app.canRequestReview(item) && (
                  <button tabIndex={tab} className={iRequested ? styles.on : ""} onClick={() => app.toggleReviewRequest(item.id)}>
                    {iRequested ? "요청함 ✓" : "후기 요청"}
                  </button>
                )}
                {isMine && requests.length > 0 && !review && <p className={styles.waitingLine}>후기 요청 {requests.length}명</p>}
                <button tabIndex={tab} className={styles.detailBtn} onClick={() => setDetail(true)}>
                  자세히
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <ItemSheet item={item} open={detail} onClose={() => setDetail(false)} />
      <AddBookSheet open={addOpen} onClose={() => setAddOpen(false)} book={book} title="내 서재에도 추가할까요?" />
    </>
  );
}
