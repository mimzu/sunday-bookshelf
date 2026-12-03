"use client";

// 위쪽 메뉴는 딱 세 개: 마을 · 우편함 · 내 집
// 버킷리스트·결산·설정은 "내 집" 안에서 찾을 수 있어요 (HouseNav).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/AppProvider";

export default function Header() {
  const app = useApp();
  const pathname = usePathname();
  const myHome = ["/shelf/" + app.me, "/bucket", "/settings", "/recap/" + app.me].includes(pathname);

  return (
    <header className="header">
      <Link href="/" className="logo">
        일요 서재 마을 <span>2026</span>
      </Link>
      <nav>
        <Link href="/" className={pathname === "/" ? "active" : ""}>
          마을
        </Link>
        <Link href="/mailbox" className={pathname === "/mailbox" ? "active" : ""}>
          우편함{app.unreadCount > 0 && <span className="dot">{app.unreadCount}</span>}
        </Link>
        <Link href={`/shelf/${app.me}`} className={myHome ? "active" : ""}>
          내 집
        </Link>
      </nav>
    </header>
  );
}
