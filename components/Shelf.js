"use client";

// 한 사람의 책장 한 줄. 공개 범위 때문에 못 보면 안내 문구를 보여줘요.
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import BookCard from "@/components/BookCard";

export default function Shelf({ ownerId, showOwner = true }) {
  const app = useApp();
  const owner = app.getUser(ownerId);
  const items = app.visibleShelf(ownerId);

  return (
    <section className="shelf">
      {showOwner && (
        <h2 className="shelf-title">
          <Link href={`/shelf/${owner.id}`}>
            {owner.name}의 2026 책장 {owner.isCreator && <span className="creator">미무주 채널</span>}
          </Link>
        </h2>
      )}
      {items === null ? (
        <p className="locked">🔒 책장은 서로 팔로우하면 볼 수 있어요</p>
      ) : items.length === 0 ? (
        <p className="locked">아직 꽂힌 책이 없어요</p>
      ) : (
        <div className="shelf-grid">
          {items.map((item) => (
            <BookCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
