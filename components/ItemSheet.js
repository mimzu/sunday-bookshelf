"use client";

// 책 카드 "자세히 보기" 창: 넓은 화면에서 후기 읽기·쓰기, 도장, 공개 범위, 고치기/빼기를 해요.
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import Sheet, { ConfirmSheet } from "@/components/Sheet";
import BookCover from "@/components/BookCover";
import AddBookSheet from "@/components/AddBookSheet";
import RecommendSheet from "@/components/RecommendSheet";
import { useStampName } from "@/components/useStampName";
import { useToast } from "@/components/Toast";
import { VISIBILITY } from "@/lib/mockData";
import { stars } from "@/lib/format";

export default function ItemSheet({ item, open, onClose }) {
  const app = useApp();
  const book = app.getBook(item.bookId);
  return (
    <Sheet open={open} onClose={onClose} title={book.title} wide>
      {open && <ItemDetail item={item} onClose={onClose} />}
    </Sheet>
  );
}

function ItemDetail({ item, onClose }) {
  const app = useApp();
  const toast = useToast();
  const stampName = useStampName();
  const book = app.getBook(item.bookId);
  const owner = app.getUser(item.userId);
  const isMine = item.userId === app.me;

  const itemStamps = app.stamps.filter((s) => s.itemId === item.id && !app.isBlocked(app.me, s.userId));
  const iStamped = itemStamps.some((s) => s.userId === app.me);
  const requests = app.reviewRequests.filter((r) => r.itemId === item.id);
  const iRequested = requests.some((r) => r.userId === app.me);
  const review = app.reviews[item.id];
  const reviewVisible = review && app.canViewLevel(item.userId, review.visibility);

  const [writing, setWriting] = useState(false);
  const [draft, setDraft] = useState(review?.text ?? "");
  const [editInfo, setEditInfo] = useState(false);
  const [confirm, setConfirm] = useState(null); // 'remove' | 'deleteReview'
  const [addMine, setAddMine] = useState(false);
  const [recommendOpen, setRecommendOpen] = useState(false);
  const inMyShelf = !!app.myItemForBook(book.id);

  function stamp() {
    const added = app.toggleStamp(item.id);
    if (added && !inMyShelf) setAddMine(true);
  }

  return (
    <div className="detail">
      <div className="detail-cover">
        <BookCover book={book} />
      </div>

      <div className="detail-main">
        <p className="detail-meta">
          {book.author} · <Link href={`/shelf/${owner.id}`} onClick={onClose}>{owner.name}의 서재</Link> · {item.month}월에 읽음
        </p>
        {item.rating > 0 && <p className="detail-stars" aria-label={`별점 ${item.rating}점`}>{stars(item.rating)}</p>}
        {item.oneLine && <p className="detail-oneline">“{item.oneLine}”</p>}

        {/* 도장 */}
        <h3 className="mini-title">나도 읽었어 도장 {itemStamps.length > 0 && `· ${itemStamps.length}`}</h3>
        <div className="stamp-row">
          {itemStamps.length === 0 && <span className="hint">아직 도장이 없어요</span>}
          {itemStamps.map((s) => (
            <span key={s.userId} className="stamp">
              {stampName(s.userId)}
            </span>
          ))}
        </div>

        {/* 후기 */}
        <h3 className="mini-title">후기</h3>
        {reviewVisible && !writing && (
          <div className="memo">
            <span className="tape" />
            <p>{review.text}</p>
            {review.requestedBy.length > 0 && <small>{review.requestedBy.map(stampName).join(", ")} 님의 신청으로 박제됨</small>}
          </div>
        )}
        {!review && !isMine && <p className="hint">아직 후기가 없어요.</p>}
        {isMine && requests.length > 0 && (
          <p className="waiting-line">💌 {requests.map((r) => stampName(r.userId)).join(", ")} 님이 후기를 기다려요</p>
        )}

        {isMine && writing && (
          <div className="form">
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={5} placeholder="후기를 남기면 카드에 박제돼요" autoFocus />
            <div className="row-end">
              <button className="btn ghost" onClick={() => setWriting(false)}>
                취소
              </button>
              <button
                className="btn primary"
                disabled={!draft.trim()}
                onClick={() => {
                  app.saveReview(item.id, draft.trim());
                  setWriting(false);
                  toast(requests.length ? "후기를 박제하고 신청한 분들께 알렸어요 📌" : "후기를 박제했어요 📌");
                }}
              >
                {review ? "고친 후기 저장" : "후기 박제하기"}
              </button>
            </div>
          </div>
        )}

        {isMine && !writing && (
          <div className="btn-row">
            <button className="btn primary" onClick={() => { setDraft(review?.text ?? ""); setWriting(true); }}>
              {review ? "✏️ 후기 고치기" : "✏️ 후기 쓰기"}
            </button>
            {review && (
              <>
                <select
                  aria-label="후기 공개 범위"
                  value={review.visibility}
                  onChange={(e) => app.setReviewVisibility(item.id, e.target.value)}
                >
                  {Object.entries(VISIBILITY).map(([k, v]) => (
                    <option key={k} value={k}>
                      후기 {v.icon} {v.label}
                    </option>
                  ))}
                </select>
                <button className="btn ghost" onClick={() => setConfirm("deleteReview")}>
                  후기 지우기
                </button>
              </>
            )}
          </div>
        )}

        {/* 다른 사람 책: 도장 / 후기 신청 / 담기 / 추천 */}
        {!isMine && (
          <div className="btn-row">
            <button className={`btn ${iStamped ? "stamped" : "primary"}`} onClick={stamp}>
              🖍 {iStamped ? "도장 찍었어요" : "나도 읽었어"}
            </button>
            {!review && app.canRequestReview(item) && (
              <button className={`btn ${iRequested ? "stamped" : ""}`} onClick={() => app.toggleReviewRequest(item.id)}>
                🙋 {iRequested ? "후기 신청함" : "후기 궁금해요!"}
              </button>
            )}
            {!inMyShelf && !app.inBucket(book.id) && (
              <button className="btn" onClick={() => { app.addToBucket(book); toast("2027 버킷리스트에 담았어요"); }}>
                📚 버킷리스트에 담기
              </button>
            )}
          </div>
        )}
        {iStamped && !inMyShelf && (
          <p className="hint">
            내 서재엔 아직 없어요.{" "}
            <button className="link-btn" onClick={() => setAddMine(true)}>
              내 서재에도 꽂기
            </button>
          </p>
        )}

        <div className="detail-foot">
          <Link href={`/book/${book.id}`} onClick={onClose} className="link-btn">
            이 책을 읽은 이웃·후기 모아 보기 →
          </Link>
          <button className="link-btn" onClick={() => setRecommendOpen(true)}>
            💌 친구에게 추천
          </button>
          {isMine && (
            <>
              <button className="link-btn" onClick={() => setEditInfo(true)}>
                정보 고치기 ({VISIBILITY[item.visibility].icon} {VISIBILITY[item.visibility].label})
              </button>
              <button className="link-btn danger" onClick={() => setConfirm("remove")}>
                서재에서 빼기
              </button>
            </>
          )}
        </div>
      </div>

      <AddBookSheet open={editInfo} onClose={() => setEditInfo(false)} item={item} />
      <AddBookSheet open={addMine} onClose={() => setAddMine(false)} book={book} title="내 서재에도 꽂을까요?" />
      <RecommendSheet open={recommendOpen} onClose={() => setRecommendOpen(false)} book={book} />
      <ConfirmSheet
        open={confirm === "remove"}
        title="서재에서 뺄까요?"
        message="이 책에 찍힌 도장과 후기도 함께 사라져요. 되돌릴 수 없어요."
        confirmLabel="빼기"
        danger
        onConfirm={() => {
          app.removeShelfItem(item.id);
          toast("서재에서 뺐어요");
          onClose();
        }}
        onClose={() => setConfirm(null)}
      />
      <ConfirmSheet
        open={confirm === "deleteReview"}
        title="후기를 지울까요?"
        message="박제된 후기가 사라져요. 되돌릴 수 없어요."
        confirmLabel="지우기"
        danger
        onConfirm={() => {
          app.deleteReview(item.id);
          toast("후기를 지웠어요");
        }}
        onClose={() => setConfirm(null)}
      />
    </div>
  );
}
