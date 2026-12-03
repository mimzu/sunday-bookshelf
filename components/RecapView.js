"use client";

// 연말결산: /recap/닉네임
// 올해 읽은 권수, 달마다 읽은 책, 별점 TOP 5, 도장을 가장 많이 받은 책을 한 장에 모아요.
// 영상 캡처나 공유하기 좋게 한 장짜리 카드로 만들었어요.
import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import BookCover from "@/components/BookCover";
import HouseNav from "@/components/HouseNav";
import ShareButton from "@/components/ShareButton";
import { stars } from "@/lib/format";
import Snowman from "@/components/Snowman";
import { houseColor } from "@/lib/looks";

const YEAR = new Date().getFullYear();

export default function RecapView() {
  const { nickname } = useParams();
  const app = useApp();
  const owner = app.getUser(nickname);
  if (!owner) return <p className="locked">그런 이웃은 없어요 🥲</p>;
  const isMe = owner.id === app.me;

  const shelf = app.visibleShelf(owner.id);
  const header = (
    <>
      {isMe ? (
        <>
          <div className="profile">
            <div>
              <h1>내 집</h1>
              <p>올해 읽은 책을 한 장으로 정리했어요. 캡처해서 연말결산 영상에 써도 좋아요.</p>
            </div>
            <ShareButton path={`/recap/${owner.id}`} label="🔗 결산 링크 복사" />
          </div>
          <HouseNav />
        </>
      ) : (
        <Link href={`/shelf/${owner.id}`} className="back">
          ← {owner.name}의 집으로
        </Link>
      )}
    </>
  );
  if (shelf === null)
    return (
      <>
        {header}
        <p className="locked">🔒 서재가 공개되지 않아서 결산을 볼 수 없어요</p>
      </>
    );

  const items = shelf.filter((i) => i.year === YEAR);
  if (items.length === 0)
    return (
      <>
        {header}
        <div className="panel">
          <p>{YEAR}년 서재가 아직 비어 있어요. 책을 꽂으면 결산이 만들어져요.</p>
        </div>
      </>
    );

  // 달마다 몇 권
  const perMonth = Array.from({ length: 12 }, (_, m) => items.filter((i) => i.month === m + 1).length);
  const maxMonth = Math.max(...perMonth, 1);
  const bestMonth = perMonth.indexOf(Math.max(...perMonth)) + 1;

  // TOP 5: 별점 높은 순 → 같은 별점이면 도장 많은 순
  const stampCount = (id) => app.stamps.filter((s) => s.itemId === id).length;
  const top = [...items].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || stampCount(b.id) - stampCount(a.id)).slice(0, 5);

  const totalStamps = items.reduce((s, i) => s + stampCount(i.id), 0);
  const mostStamped = [...items].sort((a, b) => stampCount(b.id) - stampCount(a.id))[0];
  const reviewCount = items.filter((i) => app.reviews[i.id]).length;
  const bucketCount = app.recommendations.filter((r) => r.to === owner.id && (r.status === "bucket" || r.status === "done")).length;
  const bucketVisible = app.canViewLevel(owner.id, app.settingsOf(owner.id).bucket);

  return (
    <>
      {header}
      <article className="recap" aria-label={`${owner.name}의 ${YEAR} 독서 결산`}>
        <span className="recap-snowman">
          <Snowman type={owner.character} color={houseColor(owner).accent} size={72} />
        </span>
        <p className="recap-kicker">일요 서재 마을 · {YEAR} 연말결산</p>
        <h2 className="recap-title">
          {owner.name}의 {YEAR}년은
          <br />
          <span className="recap-big">{items.length}권</span>의 책과 함께였어요
        </h2>

        <div className="recap-stats">
          <div>
            <b>{bestMonth}월</b>
            <span>가장 많이 읽은 달</span>
          </div>
          <div>
            <b>{totalStamps}개</b>
            <span>받은 “나도 읽었어” 도장</span>
          </div>
          <div>
            <b>{reviewCount}편</b>
            <span>박제한 후기</span>
          </div>
          {bucketVisible && (
            <div>
              <b>{bucketCount}권</b>
              <span>2027 버킷리스트</span>
            </div>
          )}
        </div>

        <h3 className="recap-sub">올해의 책 TOP {top.length}</h3>
        <ol className="recap-top">
          {top.map((i, idx) => {
            const book = app.getBook(i.bookId);
            return (
              <li key={i.id}>
                <span className="rank">{idx + 1}</span>
                <Link href={`/book/${book.id}`} className="recap-cover">
                  <BookCover book={book} small />
                </Link>
                <span className="recap-book">
                  <b>{book.title}</b>
                  <small>
                    {book.author}
                    {i.rating > 0 && <span className="gold"> {stars(i.rating)}</span>}
                  </small>
                  {i.oneLine && <em>“{i.oneLine}”</em>}
                </span>
              </li>
            );
          })}
        </ol>

        <h3 className="recap-sub">달마다 읽은 책</h3>
        <div className="months" role="img" aria-label={perMonth.map((n, m) => `${m + 1}월 ${n}권`).join(", ")}>
          {perMonth.map((n, m) => (
            <div key={m} className="month">
              <span className="month-bar" style={{ height: `${(n / maxMonth) * 100}%` }}>
                {n > 0 && <i>{n}</i>}
              </span>
              <small>{m + 1}</small>
            </div>
          ))}
        </div>

        {mostStamped && stampCount(mostStamped.id) > 0 && (
          <p className="recap-foot">
            🖍 이웃들과 가장 많이 함께 읽은 책은 <b>『{app.getBook(mostStamped.bookId).title}』</b> (도장 {stampCount(mostStamped.id)}개)
          </p>
        )}
      </article>
    </>
  );
}
