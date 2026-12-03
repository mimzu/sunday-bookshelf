"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/AppProvider";

const MENU = [
  { href: "/", label: "마을" },
  { href: "/bucket", label: "추천함·버킷리스트" },
  { href: "/settings", label: "공개 설정" },
];

export default function Header() {
  const app = useApp();
  const pathname = usePathname();
  const inbox = app.recommendations.filter((r) => r.to === app.currentUser && r.status === "inbox").length;

  return (
    <header className="header">
      <Link href="/" className="logo">
        일요 서재 마을 <span>2026</span>
      </Link>
      <nav>
        {MENU.map((m) => (
          <Link key={m.href} href={m.href} className={pathname === m.href ? "active" : ""}>
            {m.label}
            {m.href === "/bucket" && inbox > 0 && <span className="dot">{inbox}</span>}
          </Link>
        ))}
        <Link href={`/shelf/${app.currentUser}`} className="me">
          내 서재
        </Link>
      </nav>
    </header>
  );
}
