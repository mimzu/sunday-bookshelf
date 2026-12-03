"use client";

// 우편함: 도장, 후기 신청, 박제된 후기, 추천 쪽지, 새 팔로워 소식이 모여요.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { useStampName } from "@/components/useStampName";
import { timeAgo } from "@/lib/format";
import Snowman from "@/components/Snowman";
import { houseColor } from "@/lib/looks";

export default function MailboxPage() {
  const app = useApp();
  const stampName = useStampName();
  // 들어왔을 때 안 읽었던 소식은 표시해 두고, 모두 읽음으로 바꿔요
  const [unreadIds] = useState(() => new Set(app.myNotifications.filter((n) => !n.read).map((n) => n.id)));
  const { markAllRead, unreadCount } = app;
  useEffect(() => {
    if (unreadCount > 0) markAllRead();
  }, [unreadCount, markAllRead]);

  function describe(n) {
    const who = n.type === "stamp" ? stampName(n.from) : app.getUser(n.from)?.name ?? "누군가";
    const item = n.itemId && app.shelfItems.find((i) => i.id === n.itemId);
    const title = item ? app.getBook(item.bookId)?.title : n.bookId ? app.getBook(n.bookId)?.title : "";
    switch (n.type) {
      case "stamp":
        return { text: `${who}님이 『${title}』에 “나도 읽었어” 도장을 찍었어요`, href: `/shelf/${app.me}` };
      case "request":
        return { text: `${who}님이 『${title}』 후기를 요청했어요`, href: `/shelf/${app.me}`, cta: "작성하기" };
      case "review":
        return { text: `${who}님이 요청하신 『${title}』 후기를 남겼어요`, href: `/shelf/${n.from}`, cta: "읽기" };
      case "recommend":
        return { text: `${who}님이 『${title}』을(를) 추천했어요`, href: "/bucket", cta: "보기" };
      case "follow":
        return {
          text: app.isFollowing(app.me, n.from) ? `${who}님이 나를 팔로우했어요. 서로 마을 주민이에요!` : `${who}님이 나를 팔로우했어요. 맞팔하면 내 마을에도 집이 생겨요`,
          href: `/shelf/${n.from}`,
          cta: app.isFollowing(app.me, n.from) ? null : "가기",
        };
      default:
        return { text: "새 소식", href: "/" };
    }
  }

  return (
    <>
      <h1 className="page-title">우편함</h1>
      <p className="page-desc">이웃들의 소식이 여기로 와요.</p>

      {app.myNotifications.length === 0 ? (
        <div className="panel empty-mail">
          <p>아직 우편함이 비어 있어요.</p>
          <p className="hint">이웃 책에 “나도 읽었어”를 누르면 소식이 오기 시작해요.</p>
        </div>
      ) : (
        <ul className="mail-list">
          {app.myNotifications.map((n) => {
            const d = describe(n);
            return (
              <li key={n.id} className={unreadIds.has(n.id) ? "unread" : ""}>
                <Link href={d.href}>
                  <span className="mail-icon" aria-hidden="true">
                    <Snowman type={app.getUser(n.from)?.character} color={houseColor(app.getUser(n.from)).accent} size={34} />
                  </span>
                  <span className="mail-text">
                    {d.text}
                    <small>
                      {timeAgo(n.createdAt)}
                      {unreadIds.has(n.id) && " · 새 소식"}
                      {d.cta && ` · ${d.cta} →`}
                    </small>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
