"use client";

// 내 집 안의 방들: 서재 · 버킷리스트 · 결산 · 설정
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/AppProvider";

export default function HouseNav() {
  const app = useApp();
  const pathname = usePathname();
  const inbox = app.recommendations.filter((r) => r.to === app.me && r.from !== app.me && r.status === "inbox").length;
  const rooms = [
    { href: `/shelf/${app.me}`, label: "📚 서재" },
    { href: "/bucket", label: "📋 버킷리스트", count: inbox },
    { href: `/recap/${app.me}`, label: "📊 2026 결산" },
    { href: "/settings", label: "⚙️ 설정" },
  ];
  return (
    <nav className="house-nav" aria-label="내 집 메뉴">
      {rooms.map((r) => (
        <Link key={r.href} href={r.href} className={pathname === r.href ? "active" : ""} aria-current={pathname === r.href ? "page" : undefined}>
          {r.label}
          {r.count > 0 && <span className="dot">{r.count}</span>}
        </Link>
      ))}
    </nav>
  );
}
