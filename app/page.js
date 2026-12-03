"use client";

// 홈: 나의 마을
// 팔로우한 사람마다 내 마을에 집이 한 채씩 생겨요. 집을 누르면 그 사람의 서재로 들어가요.
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import House from "@/components/House";
import AddBookSheet from "@/components/AddBookSheet";
import { isRecent } from "@/lib/format";

function Tree({ size = 1 }) {
  return <span className="tree" style={{ "--s": size }} aria-hidden="true" />;
}

// 처음 온 사람을 위한 3단계 안내
function Onboarding() {
  const app = useApp();
  const [addOpen, setAddOpen] = useState(false);
  if (app.onboardingState.dismissed) return null;

  const creator = app.users.find((u) => u.isCreator);
  const neighborId = creator.id === app.me ? app.users.find((u) => u.id !== app.me).id : creator.id;
  const myCount = app.shelfItems.filter((i) => i.userId === app.me).length;
  const stamped = app.stamps.some((s) => s.userId === app.me);
  const steps = [
    {
      done: !!app.onboardingState.pickedSnowman,
      label: "내 눈사람 고르기",
      action: (
        <Link className="btn small" href="/settings">
          고르러 가기
        </Link>
      ),
    },
    {
      done: myCount >= 3,
      label: `내 서재에 올해 읽은 책 3권 꽂기 (${Math.min(myCount, 3)}/3)`,
      action: (
        <button className="btn primary small" onClick={() => setAddOpen(true)}>
          책 꽂기
        </button>
      ),
    },
    {
      done: app.onboardingState.visitedNeighbor,
      label: "이웃 서재에 놀러 가기",
      action: (
        <Link className="btn small" href={`/shelf/${neighborId}`}>
          놀러 가기
        </Link>
      ),
    },
    { done: stamped, label: "이웃 책에 “나도 읽었어” 도장 찍기", action: <span className="hint">이웃 서재에서 카드를 뒤집어 보세요</span> },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <section className="panel onboarding" aria-label="시작 안내">
      <div className="onboarding-head">
        <b>{doneCount === steps.length ? "🎉 이사 완료! 이제 마을을 마음껏 즐겨요" : `🏡 마을에 온 걸 환영해요 · ${doneCount}/${steps.length}`}</b>
        <button className="icon-btn" onClick={() => app.setOnboarding({ dismissed: true })} aria-label="안내 닫기">
          ✕
        </button>
      </div>
      {doneCount < steps.length && (
        <ol>
          {steps.map((s, i) => (
            <li key={i} className={s.done ? "done" : ""}>
              <span>
                {s.done ? "✅" : "⬜"} {s.label}
              </span>
              {!s.done && s.action}
            </li>
          ))}
        </ol>
      )}
      <AddBookSheet open={addOpen} onClose={() => setAddOpen(false)} />
    </section>
  );
}

export default function VillagePage() {
  const app = useApp();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("recent");
  const me = app.getUser(app.me);
  const creator = app.users.find((u) => u.isCreator);

  // 마을 주민: 나 + 미무주(채널 집은 모두의 마을에 기본으로 있어요) + 내가 팔로우한 사람들 (차단한 사람 제외)
  const followed = app.users
    .filter((u) => u.id !== me.id && u.id !== creator.id && app.isFollowing(me.id, u.id) && !app.isBlocked(me.id, u.id))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name, "ko") : (b.lastActive ?? "").localeCompare(a.lastActive ?? "")));
  const residents = [me, ...(creator.id !== me.id && !app.isBlocked(me.id, creator.id) ? [creator] : []), ...followed];

  const query = q.trim();
  const matches = (u) => !query || u.name.includes(query) || u.id.includes(query);
  const shownResidents = residents.filter(matches);

  // 이웃 동네: 팔로우 안 한 사람 (검색 중이면 검색어로, 아니면 나와 같은 책을 읽은 순)
  const myBooks = new Set(app.shelfItems.filter((i) => i.userId === me.id).map((i) => i.bookId));
  const neighbors = app.users
    .filter((u) => !residents.includes(u) && !app.isBlocked(me.id, u.id) && app.settingsOf(u.id).shelf === "public" && matches(u))
    .map((u) => ({ user: u, overlap: app.shelfItems.filter((i) => i.userId === u.id && myBooks.has(i.bookId)).length }))
    .sort((a, b) => b.overlap - a.overlap);

  return (
    <>
      <h1 className="page-title">{me.name}의 마을</h1>
      <p className="page-desc">집을 누르면 서재로 들어가요. 팔로우하면 마을에 집이 하나 더 생겨요.</p>

      <Onboarding />

      <div className="village-tools">
        <input
          type="search"
          className="search-input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="닉네임으로 이웃 찾기"
          aria-label="이웃 찾기"
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="집 순서">
          <option value="recent">최근 활동순</option>
          <option value="name">이름순</option>
        </select>
      </div>

      <section className="village">
        <Tree size={1.1} />
        {shownResidents.length === 0 && <p className="locked">마을에서 &ldquo;{query}&rdquo;을(를) 찾지 못했어요</p>}
        {shownResidents.map((u, i) => {
          const shelf = app.visibleShelf(u.id);
          return (
            <div key={u.id} className="lot" style={{ marginTop: i % 2 ? 26 : 0 }}>
              <House
                user={u}
                isMe={u.id === me.id}
                locked={shelf === null}
                bookCount={shelf?.length ?? 0}
                active={isRecent(u.lastActive)}
                note={u.id === creator.id && u.id !== me.id ? "미무주 채널 서재" : undefined}
              />
            </div>
          );
        })}
        <Tree size={0.8} />
        <Tree />
        <div className="ground" />
      </section>
      <p className="legend">굴뚝에 연기가 나는 집은 일주일 안에 새 책이나 후기가 올라온 집이에요.</p>

      {neighbors.length > 0 && (
        <>
          <h2 className="section-title">{query ? "마을 밖에서 찾은 이웃" : "이웃 동네"}</h2>
          <p className="page-desc" style={{ marginBottom: 12 }}>
            놀러 가 보고 마음에 들면 팔로우해서 내 마을로 초대해요.
          </p>
          <div className="neighbors">
            {neighbors.map(({ user, overlap }) => (
              <House key={user.id} user={user} small active={isRecent(user.lastActive)} note={overlap > 0 ? `나와 같은 책 ${overlap}권` : "새로운 이웃"} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
