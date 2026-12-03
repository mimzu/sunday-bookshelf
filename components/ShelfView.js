"use client";

// 한 사람의 집(서재): /shelf/닉네임
// - 내 집이면: 책 꽂기, 서재 링크 복사, 집 안 메뉴(버킷리스트·결산·설정)
// - 남의 집이면: 팔로우(마을에 초대), 책 추천, 링크 복사, 신고·차단
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import Shelf from "@/components/Shelf";
import BookCover from "@/components/BookCover";
import HouseNav from "@/components/HouseNav";
import AddBookSheet from "@/components/AddBookSheet";
import RecommendSheet from "@/components/RecommendSheet";
import ShareButton from "@/components/ShareButton";
import Sheet, { ConfirmSheet } from "@/components/Sheet";
import { useToast } from "@/components/Toast";
import Snowman from "@/components/Snowman";
import { houseColor } from "@/lib/looks";

const REPORT_REASONS = ["불쾌한 후기·쪽지", "스팸·광고", "도배 (후기 신청·추천 반복)", "사칭", "기타"];

export default function ShelfView() {
  const { nickname } = useParams();
  const app = useApp();
  const toast = useToast();
  const owner = app.getUser(nickname);
  const isMe = owner?.id === app.me;

  const [addOpen, setAddOpen] = useState(false);
  const [recOpen, setRecOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirm, setConfirm] = useState(null); // 'unfollow' | 'block'
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [detail, setDetail] = useState("");
  const [year, setYear] = useState(null);

  // 이웃 서재에 놀러 왔다면 시작 안내의 2단계 완료
  const { setOnboarding, onboardingState } = app;
  useEffect(() => {
    if (owner && !isMe && !onboardingState.visitedNeighbor) setOnboarding({ visitedNeighbor: true });
  }, [owner, isMe, onboardingState.visitedNeighbor, setOnboarding]);

  if (!owner) return <p className="locked">그런 집은 마을에 없어요 🥲</p>;

  const following = app.isFollowing(app.me, owner.id);
  const friend = app.isFriend(app.me, owner.id);
  const iBlocked = app.myBlocks.includes(owner.id);
  const items = app.visibleShelf(owner.id);

  // 해마다 따로 보기 (두 해 이상 있을 때만 탭이 보여요)
  const years = items ? [...new Set(items.map((i) => i.year))].sort((a, b) => b - a) : [];
  const shownYear = year ?? years[0];
  const yearItems = items ? items.filter((i) => i.year === shownYear) : [];

  // 버킷리스트 (공개 범위에 따라)
  const bucketVisible = app.canViewLevel(owner.id, app.settingsOf(owner.id).bucket);
  const bucket = app.recommendations.filter((r) => r.to === owner.id && (r.status === "bucket" || r.status === "done"));

  return (
    <>
      {!isMe && (
        <Link href="/" className="back">
          ← 마을로
        </Link>
      )}
      <div className="profile">
        <div className="who">
          <span className="avatar">
            <Snowman type={owner.character} color={houseColor(owner).accent} size={56} />
          </span>
          <div>
            <h1>
              {isMe ? "내 집" : `${owner.name}의 집`} {friend && <small className="tag">👥 친구</small>}
            </h1>
            <p>{owner.bio}</p>
          </div>
        </div>
        <div className="profile-actions">
          {isMe ? (
            <>
              <button className="btn primary" onClick={() => setAddOpen(true)}>
                ＋ 책 추가
              </button>
              <ShareButton path={`/shelf/${owner.id}`} label="공유" />
            </>
          ) : iBlocked ? null : (
            <>
              <button
                className={`btn ${following ? "" : "primary"}`}
                onClick={() => (following ? setConfirm("unfollow") : (app.toggleFollow(owner.id), toast(`${owner.name}님 집이 내 마을에 생겼어요`)))}
              >
                {following ? "팔로잉" : "팔로우"}
              </button>
              {app.canRecommendTo(owner.id) && (
                <button className="btn" onClick={() => setRecOpen(true)}>
                  추천
                </button>
              )}
              <button className="btn icon" onClick={() => setMenuOpen(true)} aria-label="더 보기" title="더 보기">
                ⋯
              </button>
            </>
          )}
        </div>
      </div>

      {isMe && <HouseNav />}

      {iBlocked ? (
        <div className="panel">
          <p>차단한 이웃이에요. 서로의 서재와 우편함이 보이지 않아요.</p>
          <button className="btn" style={{ marginTop: 12 }} onClick={() => { app.unblock(owner.id); toast("차단을 풀었어요"); }}>
            차단 풀기
          </button>
        </div>
      ) : (
        <>
          {!isMe && !following && <p className="notice">팔로우하면 내 마을에 이 집이 생겨요.</p>}
          {!isMe && !friend && following && <p className="notice">서로 팔로우하면 책을 추천할 수 있어요.</p>}

          {years.length > 1 && (
            <div className="year-tabs" role="tablist">
              {years.map((y) => (
                <button key={y} role="tab" aria-selected={y === shownYear} className={y === shownYear ? "active" : ""} onClick={() => setYear(y)}>
                  {y}
                </button>
              ))}
            </div>
          )}

          {/* 서재 안: 따뜻한 조명 아래 책장 */}
          <div className="study">
            <div className="study-head">
              <h2>
                {shownYear ?? new Date().getFullYear()} 서재 {yearItems.length > 0 && <small>· {yearItems.length}권 · 표지를 누르면 뒤집혀요</small>}
              </h2>
              {!isMe && items && (
                <Link className="link-btn light" href={`/recap/${owner.id}`}>
                  결산
                </Link>
              )}
            </div>
            {items === null ? (
              <p className="locked">🔒 이 서재는 서로 팔로우하면 들어갈 수 있어요</p>
            ) : yearItems.length === 0 ? (
              isMe ? (
                <div className="empty-study">
                  <p>아직 서재가 비어 있어요. 올해 읽은 책을 추가해 보세요.</p>
                  <button className="btn primary" onClick={() => setAddOpen(true)}>
                    ＋ 책 추가
                  </button>
                </div>
              ) : (
                <p className="locked">아직 책장이 비어 있어요</p>
              )
            ) : (
              <Shelf items={yearItems} />
            )}
          </div>

          {!isMe && (
            <>
              <h2 className="section-title">{owner.name}의 2027 버킷리스트</h2>
              {!bucketVisible ? (
                <p className="locked">🔒 버킷리스트는 비공개예요</p>
              ) : bucket.length === 0 ? (
                <p className="locked">아직 담긴 책이 없어요</p>
              ) : (
                <div className="letters">
                  {bucket.map((r) => {
                    const book = app.getBook(r.bookId);
                    return (
                      <Link key={r.id} href={`/book/${book.id}`} className={`letter ${r.status === "done" ? "done" : ""}`}>
                        <div className="letter-cover">
                          <BookCover book={book} small />
                        </div>
                        <div className="letter-body">
                          <b>{book.title}</b>
                          <span className="letter-from">
                            {r.from === r.to ? "직접 담음" : `${app.getUser(r.from).name} 추천`} {r.status === "done" && "· 다 읽음 ✅"}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </>
      )}

      <AddBookSheet open={addOpen} onClose={() => setAddOpen(false)} />
      <RecommendSheet open={recOpen} onClose={() => setRecOpen(false)} to={owner.id} />

      {/* ⋯ 더 보기: 링크 복사 · 신고 · 차단 */}
      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={`${owner.name}의 집`}>
        <div className="menu-list">
          <ShareButton path={`/shelf/${owner.id}`} label="링크 복사" className="menu-item" />
          <button className="menu-item" onClick={() => { setMenuOpen(false); setReportOpen(true); }}>
            신고
          </button>
          <button className="menu-item danger" onClick={() => { setMenuOpen(false); setConfirm("block"); }}>
            차단
          </button>
        </div>
      </Sheet>

      <Sheet open={reportOpen} onClose={() => setReportOpen(false)} title="신고하기">
        <div className="form">
          <fieldset className="radio-list">
            <legend>어떤 문제가 있나요?</legend>
            {REPORT_REASONS.map((r) => (
              <label key={r}>
                <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} /> {r}
              </label>
            ))}
          </fieldset>
          <label className="field">
            자세히 (선택)
            <textarea rows={3} value={detail} onChange={(e) => setDetail(e.target.value)} />
          </label>
          <div className="row-end">
            <button className="btn ghost" onClick={() => setReportOpen(false)}>
              취소
            </button>
            <button
              className="btn danger"
              onClick={() => {
                app.report(owner.id, reason, detail.trim());
                setReportOpen(false);
                setDetail("");
                toast("신고가 접수됐어요. 확인 후 조치할게요");
              }}
            >
              신고
            </button>
          </div>
        </div>
      </Sheet>

      <ConfirmSheet
        open={confirm === "unfollow"}
        title="팔로우를 끊을까요?"
        message={`${owner.name}님 집이 내 마을에서 사라져요. 언제든 다시 초대할 수 있어요.`}
        confirmLabel="팔로우 끊기"
        onConfirm={() => app.toggleFollow(owner.id)}
        onClose={() => setConfirm(null)}
      />
      <ConfirmSheet
        open={confirm === "block"}
        title={`${owner.name}님을 차단할까요?`}
        message="서로 팔로우가 끊기고, 서로의 서재·도장·후기 신청·추천이 보이지 않아요. 설정에서 언제든 풀 수 있어요."
        confirmLabel="차단하기"
        danger
        onConfirm={() => {
          app.block(owner.id);
          toast("차단했어요");
        }}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}
