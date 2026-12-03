"use client";

// 책장 칸. 책이 많으면 한 줄씩 나무 선반 위에 놓여요.
import BookCard from "@/components/BookCard";

export default function Shelf({ items }) {
  return (
    <div className="shelf-grid">
      {items.map((item) => (
        <div key={item.id} className="shelf-cell">
          <BookCard item={item} />
        </div>
      ))}
    </div>
  );
}
