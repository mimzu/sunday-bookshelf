"use client";

// 홈: 미무주 책장(모두에게 기본으로 보임) + 내가 팔로우한 사람들의 책장 + 취향 비슷한 사람
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import Shelf from "@/components/Shelf";

export default function HomePage() {
  const app = useApp();
  const creator = app.users.find((u) => u.isCreator);

  // 내가 팔로우하는 사람들 (채널 주인은 위에 따로 보여주니 빼요)
  const following = app.users.filter(
    (u) => u.id !== app.currentUser && u.id !== creator.id && app.isFollowing(app.currentUser, u.id)
  );

  // 취향 비슷한 사람: 나와 같은 책을 읽은 권수가 많은 순
  const myBooks = new Set(app.shelfItems.filter((i) => i.userId === app.currentUser).map((i) => i.bookId));
  const similar = app.users
    .filter((u) => u.id !== app.currentUser && app.settingsOf(u.id).shelf === "public")
    .map((u) => ({
      user: u,
      overlap: app.shelfItems.filter((i) => i.userId === u.id && myBooks.has(i.bookId)).length,
    }))
    .filter((x) => x.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap);

  return (
    <>
      <h1 className="page-title">우리들의 2026 책장</h1>
      <p className="page-desc">표지를 누르면 카드가 뒤집혀요. 읽은 책엔 도장을, 궁금한 책엔 후기 신청을!</p>

      {creator.id !== app.currentUser && <Shelf ownerId={creator.id} />}
      <Shelf ownerId={app.currentUser} />

      {following.map((u) => (
        <Shelf key={u.id} ownerId={u.id} />
      ))}

      {similar.length > 0 && (
        <>
          <h2 className="section-title">나랑 취향 비슷한 사람</h2>
          <div className="panel">
            {similar.map(({ user, overlap }) => (
              <p key={user.id}>
                <Link href={`/shelf/${user.id}`}>
                  <b>{user.name}</b> — 나와 같은 책 {overlap}권
                </Link>
              </p>
            ))}
          </div>
        </>
      )}
    </>
  );
}
