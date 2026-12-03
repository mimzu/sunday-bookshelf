"use client";

// 홈: 나의 마을
// 팔로우한 사람마다 내 마을에 집이 한 채씩 생겨요. 집을 누르면 그 사람의 서재로 들어가요.
import { useApp } from "@/components/AppProvider";
import House from "@/components/House";

function Tree({ size = 1 }) {
  return <span className="tree" style={{ "--s": size }} aria-hidden="true" />;
}

export default function VillagePage() {
  const app = useApp();
  const me = app.getUser(app.currentUser);
  const creator = app.users.find((u) => u.isCreator);

  // 마을 주민: 나 + 미무주(채널 집은 모두의 마을에 기본으로 있어요) + 내가 팔로우한 사람들
  const residentIds = [
    me.id,
    ...(creator.id !== me.id ? [creator.id] : []),
    ...app.users
      .filter((u) => u.id !== me.id && u.id !== creator.id && app.isFollowing(me.id, u.id))
      .map((u) => u.id),
  ];

  // 이웃 동네: 아직 팔로우 안 한 전체공개 사람 중, 나와 같은 책을 읽은 사람 순
  const myBooks = new Set(app.shelfItems.filter((i) => i.userId === me.id).map((i) => i.bookId));
  const neighbors = app.users
    .filter((u) => !residentIds.includes(u.id) && app.settingsOf(u.id).shelf === "public")
    .map((u) => ({
      user: u,
      overlap: app.shelfItems.filter((i) => i.userId === u.id && myBooks.has(i.bookId)).length,
    }))
    .sort((a, b) => b.overlap - a.overlap);

  return (
    <>
      <h1 className="page-title">{me.name}의 마을</h1>
      <p className="page-desc">집을 누르면 서재로 들어가요. 팔로우하면 마을에 집이 하나 더 생겨요.</p>

      <section className="village">
        <Tree size={1.1} />
        {residentIds.map((id, i) => {
          const shelf = app.visibleShelf(id);
          return (
            <div key={id} className="lot" style={{ marginTop: i % 2 ? 26 : 0 }}>
              <House
                user={app.getUser(id)}
                order={i}
                isMe={id === me.id}
                locked={shelf === null}
                bookCount={shelf?.length ?? 0}
                note={id === creator.id && id !== me.id ? "미무주 채널 서재" : undefined}
              />
            </div>
          );
        })}
        <Tree size={0.8} />
        <Tree />
        <div className="ground" />
      </section>

      {neighbors.length > 0 && (
        <>
          <h2 className="section-title">이웃 동네</h2>
          <p className="page-desc" style={{ marginBottom: 12 }}>
            놀러 가 보고 마음에 들면 팔로우해서 내 마을로 초대해요.
          </p>
          <div className="neighbors">
            {neighbors.map(({ user, overlap }) => (
              <House
                key={user.id}
                user={user}
                small
                note={overlap > 0 ? `나와 같은 책 ${overlap}권` : "새로운 이웃"}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}
